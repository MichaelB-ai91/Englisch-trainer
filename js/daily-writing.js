/* daily-writing.js — Tägliche Mini-Schreibaufgabe.
   Jeden Tag ein neues Thema (nach Datum aus daily-writing-prompts.js), 3 Hilfswörter,
   Auto-Check (Zähl-Heuristik, keine echte Bewertung), Beispieltext und Streak (Tage in Folge).
   Gespeichert wird im Store "settings" unter dem Schlüssel "dailyWritingLog" – kein DB-Umbau nötig. */

const DailyWriting = (() => {
  const el = (id) => document.getElementById(id);
  const LOG_KEY = "dailyWritingLog";
  const LEVEL_KEY = "dailyWritingLevel";

  const CONNECTORS = {
    easy: ["and", "but", "because", "so", "then", "also"],
    medium: ["and", "but", "because", "so", "when", "after", "before", "although", "also", "however", "then"],
    hard: ["however", "therefore", "as a result", "nevertheless", "although", "on the other hand", "furthermore", "in addition", "because", "for example", "while", "whereas"],
  };
  const MIN_AVG_WORDS = { easy: 6, medium: 8, hard: 10 };

  let state = { level: "easy", entries: {}, task: null, phase: "work", text: "" };

  function dateKey(d) {
    const x = d || new Date();
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  }

  function dayNumber(key) {
    const [y, m, d] = key.split("-").map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  }

  function taskFor(level, key) {
    const list = DAILY_WRITING[level];
    return list[dayNumber(key) % list.length];
  }

  function levelInfo(id) {
    return DAILY_WRITING_LEVELS.find((l) => l.id === id) || DAILY_WRITING_LEVELS[0];
  }

  /* ---------- Speicher ---------- */
  async function load() {
    const [log, lvl] = await Promise.all([DB.get("settings", LOG_KEY), DB.get("settings", LEVEL_KEY)]);
    state.entries = (log && log.value && log.value.entries) || {};
    if (lvl && DAILY_WRITING[lvl.value]) state.level = lvl.value;
  }

  async function saveEntry(entry) {
    state.entries[dateKey()] = entry;
    await DB.put("settings", { key: LOG_KEY, value: { entries: state.entries } });
  }

  function computeStreak(entries) {
    let streak = 0;
    const d = new Date();
    if (!entries[dateKey(d)]) d.setDate(d.getDate() - 1); // heute noch offen -> ab gestern zählen
    while (entries[dateKey(d)]) {
      streak += 1;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  /* ---------- Analyse ---------- */
  function splitSentences(text) {
    return (text.match(/[^.!?\n]+[.!?]*/g) || []).map((s) => s.trim()).filter((s) => /[A-Za-zÀ-ÿ]/.test(s));
  }

  function countWordsIn(s) {
    const m = s.match(/[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'’-]*/g);
    return m ? m.length : 0;
  }

  function analyze(text, task, level) {
    const lower = text.toLowerCase();
    const sentences = splitSentences(text);
    const totalWords = sentences.reduce((sum, s) => sum + countWordsIn(s), 0);
    const avg = sentences.length ? totalWords / sentences.length : 0;
    const startsUpper = sentences.length > 0 && sentences.every((s) => /^[A-ZÀ-Þ]/.test(s));
    const endsPunct = sentences.length > 0 && sentences.every((s) => /[.!?]$/.test(s));
    const usedWords = task.words.filter(([en]) => lower.includes(en.toLowerCase()));
    const conn = CONNECTORS[level].filter((c) => new RegExp(`\\b${c}\\b`).test(lower));
    const minS = levelInfo(level).minSentences;
    const needConn = level === "hard" ? 2 : 1;

    const checks = [
      { ok: sentences.length >= minS, label: "Anzahl Sätze", detail: `${sentences.length} Satz/Sätze (Ziel: mindestens ${minS})` },
      { ok: startsUpper, label: "Satzanfang", detail: startsUpper ? "Jeder Satz beginnt mit einem Großbuchstaben." : "Mindestens ein Satz beginnt nicht mit einem Großbuchstaben." },
      { ok: endsPunct, label: "Satzende", detail: endsPunct ? "Jeder Satz endet mit . ! oder ?" : "Mindestens ein Satz hat kein Satzzeichen am Ende." },
      { ok: usedWords.length >= 2, label: "Hilfswörter", detail: `${usedWords.length} von ${task.words.length} benutzt${usedWords.length ? ": " + usedWords.map((w) => w[0]).join(", ") : ""}` },
      { ok: avg >= MIN_AVG_WORDS[level], label: "Satzlänge", detail: `durchschnittlich ${avg.toFixed(1)} Wörter pro Satz (Ziel: ab ${MIN_AVG_WORDS[level]})` },
      { ok: conn.length >= needConn, label: "Verbindungswörter", detail: conn.length ? `benutzt: ${conn.join(", ")}` : `keine gefunden (z. B. ${CONNECTORS[level].slice(0, 3).join(", ")})` },
    ];
    return { sentences: sentences.length, words: totalWords, checks, passed: checks.filter((c) => c.ok).length, total: checks.length };
  }

  /* ---------- Startseiten-Karte ---------- */
  async function renderCard() {
    await load();
    const card = el("daily-writing-card");
    if (!card) return;
    const key = dateKey();
    const done = state.entries[key];
    const streak = computeStreak(state.entries);
    const task = taskFor(state.level, key);
    card.innerHTML = `
      <div class="dw-card-top">
        <div>
          <div class="dw-card-title">✍️ Schreibaufgabe des Tages</div>
          <div class="dw-card-sub">${done ? `Heute erledigt ✓ · ${done.passed}/${done.total} Checks` : `Thema: ${task.topic}`}</div>
        </div>
        <div class="dw-streak" title="Tage in Folge">🔥 ${streak}</div>
      </div>
      <button class="btn-secondary dw-card-btn" id="btn-dw-open">${done ? "Nochmal üben" : "Jetzt schreiben (ca. 5 Min.)"}</button>`;
    el("btn-dw-open").addEventListener("click", start);
  }

  /* ---------- Aufgaben-Screen ---------- */
  function renderLevelRow() {
    const row = el("dw-level-row");
    row.innerHTML = "";
    DAILY_WRITING_LEVELS.forEach((lv) => {
      const btn = document.createElement("button");
      btn.className = "level-chip" + (state.level === lv.id ? " selected" : "");
      btn.textContent = `${lv.label} · ${lv.minSentences} Sätze`;
      btn.addEventListener("click", async () => {
        if (lv.id === state.level || state.phase !== "work") return;
        if (el("dw-input").value.trim() && !confirm("Stufe wechseln? Dein bisheriger Text geht verloren.")) return;
        state.level = lv.id;
        await DB.put("settings", { key: LEVEL_KEY, value: lv.id });
        renderTask();
      });
      row.appendChild(btn);
    });
  }

  function updateCount() {
    const n = splitSentences(el("dw-input").value).length;
    const need = levelInfo(state.level).minSentences;
    const c = el("dw-count");
    c.textContent = `${n} von ${need} Sätzen`;
    c.classList.toggle("ok", n >= need);
  }

  function renderTask() {
    const task = taskFor(state.level, dateKey());
    state.task = task;
    state.phase = "work";
    renderLevelRow();
    el("dw-topic").textContent = task.topic;
    el("dw-prompt").innerHTML = "";
    const p = document.createElement("div");
    p.textContent = task.prompt;
    const h = document.createElement("div");
    h.className = "check-detail";
    h.style.marginTop = "6px";
    h.textContent = task.hint;
    const s = document.createElement("div");
    s.style.marginTop = "8px";
    s.innerHTML = "<strong>Satzanfang-Tipp:</strong> ";
    s.appendChild(document.createTextNode(task.starter));
    el("dw-prompt").append(p, h, s);

    const wordsBox = el("dw-words");
    wordsBox.innerHTML = "";
    task.words.forEach(([en, de]) => {
      const chip = document.createElement("span");
      chip.className = "dw-word";
      chip.innerHTML = `<strong></strong> <span></span>`;
      chip.querySelector("strong").textContent = en;
      chip.querySelector("span").textContent = `= ${de}`;
      wordsBox.appendChild(chip);
    });

    const input = el("dw-input");
    input.value = "";
    input.disabled = false;
    el("dw-work").classList.remove("hidden");
    el("dw-review").classList.add("hidden");
    el("btn-dw-submit").textContent = "Prüfen";
    el("dw-title").textContent = "Schreibaufgabe des Tages";
    el("dw-streak").textContent = `🔥 ${computeStreak(state.entries)}`;
    updateCount();
  }

  async function start() {
    await load();
    App.switchScreen("daily-writing");
    renderTask();
  }

  function enterReview() {
    const text = el("dw-input").value;
    if (!text.trim()) return;
    state.phase = "review";
    state.text = text;
    state.result = analyze(text, state.task, state.level);

    el("dw-work").classList.add("hidden");
    el("dw-review").classList.remove("hidden");
    el("dw-yourtext").textContent = text;
    el("dw-checks").innerHTML = state.result.checks
      .map((c) => `<div class="check-item ${c.ok ? "ok" : "warn"}"><span class="check-icon">${c.ok ? "✓" : "!"}</span><div><strong>${c.label}</strong><div class="check-detail">${c.detail}</div></div></div>`)
      .join("");
    el("dw-score").textContent = `${state.result.passed} von ${state.result.total} Checks erfüllt`;
    el("dw-example").textContent = state.task.example;
    el("dw-example").classList.add("hidden");
    el("btn-dw-toggle-example").textContent = "Beispieltext anzeigen";
    el("btn-dw-submit").textContent = "Fertig – speichern";
    el("dw-title").textContent = "Auswertung";
    window.scrollTo(0, 0);
  }

  async function finish() {
    await saveEntry({
      level: state.level,
      topic: state.task.topic,
      text: state.text,
      sentences: state.result.sentences,
      passed: state.result.passed,
      total: state.result.total,
    });
    state.phase = "work";
    App.switchScreen("home");
  }

  /* ---------- Events ---------- */
  el("dw-input").addEventListener("input", updateCount);

  el("btn-dw-submit").addEventListener("click", () => {
    if (state.phase === "work") enterReview();
    else finish();
  });

  el("btn-dw-toggle-example").addEventListener("click", () => {
    const hidden = el("dw-example").classList.toggle("hidden");
    el("btn-dw-toggle-example").textContent = hidden ? "Beispieltext anzeigen" : "Beispieltext verbergen";
  });

  el("btn-dw-edit").addEventListener("click", () => {
    // zurück zum Text, um ihn zu überarbeiten
    state.phase = "work";
    el("dw-work").classList.remove("hidden");
    el("dw-review").classList.add("hidden");
    el("btn-dw-submit").textContent = "Prüfen";
    el("dw-title").textContent = "Schreibaufgabe des Tages";
    updateCount();
  });

  el("btn-dw-back").addEventListener("click", () => {
    if (state.phase === "work" && el("dw-input").value.trim() && !confirm("Zurück zur Startseite? Dein Text geht verloren.")) return;
    state.phase = "work";
    App.switchScreen("home");
  });

  return { renderCard, start, analyze, computeStreak, splitSentences };
})();
