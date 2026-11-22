/* ielts-app.js — Screen-Steuerung für den TEST-Bereich (IELTS-Vorbereitung).
   Folgt demselben Muster wie app.js: State-Objekt, render*-Funktionen, Event-Wiring.
   Nutzt App.switchScreen() aus app.js für die Screen-Umschaltung sowie
   Review.getDifficultCards() aus review.js, um Vokabel-Empfehlungen einzubinden.

   Ablauf: Eine "Queue" aus Einträgen {skill, item} wird nacheinander abgearbeitet
   (Reading/Listening = automatisch bewertet; Writing/Speaking = Selbsteinschätzung in
   ielts-writing.js / ielts-speaking.js). Am Ende gibt es ein gemeinsames Ergebnis. */

const IeltsApp = (() => {
  const el = (id) => document.getElementById(id);

  const state = {
    level: "beginner",
    session: null,
    speechRate: 1,
  };

  const SKILLS = [
    { id: "listening", emoji: "🎧", name: "Listening", desc: "Skript anhören und Verständnisfragen beantworten." },
    { id: "reading", emoji: "📖", name: "Reading", desc: "Lesetexte mit Multiple Choice, True/False/Not Given u.v.m." },
    { id: "writing", emoji: "✍️", name: "Writing", desc: "Task 1 & 2 mit Musterantwort und Selbsteinschätzung." },
    { id: "speaking", emoji: "🎤", name: "Speaking", desc: "Part 1–3 mit Aufnahme und Selbsteinschätzung." },
  ];

  const SELF_ASSESSED = ["writing", "speaking"];

  function levelLabel(id) {
    const lv = IELTS_LEVELS.find((l) => l.id === id);
    return lv ? lv.label : id;
  }

  function skillEmoji(skill) {
    const found = SKILLS.find((s) => s.id === skill);
    return found ? found.emoji : "🎯";
  }

  function skillLabel(skill) {
    const found = SKILLS.find((s) => s.id === skill);
    if (found) return found.name;
    return skill === "short" ? "Kurztest" : "Full Test";
  }

  function roundHalf(x) {
    return Math.round(x * 2) / 2;
  }

  /* ---------------- Home ---------------- */
  function renderLevelRow() {
    const row = el("test-level-row");
    row.innerHTML = "";
    IELTS_LEVELS.forEach((lv) => {
      const btn = document.createElement("button");
      btn.className = "level-chip" + (state.level === lv.id ? " selected" : "");
      btn.textContent = lv.label;
      btn.addEventListener("click", () => {
        state.level = lv.id;
        renderLevelRow();
      });
      row.appendChild(btn);
    });
  }

  function renderSkillGrid() {
    const grid = el("test-skill-grid");
    grid.innerHTML = "";
    SKILLS.forEach((skill) => {
      const card = document.createElement("button");
      card.className = "skill-card";
      card.innerHTML = `
        <span class="emoji">${skill.emoji}</span>
        <span class="name">${skill.name}</span>
        <span class="desc">${skill.desc}</span>
      `;
      card.addEventListener("click", () => startPractice(skill.id, state.level));
      grid.appendChild(card);
    });
  }

  async function renderResultsSummary() {
    const attempts = await DB.getAll("ieltsAttempts");
    const container = el("test-results-summary");
    if (!attempts.length) {
      container.innerHTML = `<div class="empty-state">Noch keine Testergebnisse. Starte deine erste Übung!</div>`;
      return;
    }
    const sorted = attempts.slice().sort((a, b) => b.id.localeCompare(a.id)).slice(0, 5);
    container.innerHTML = sorted
      .map(
        (a) => `
      <div class="progress-item">
        <div class="progress-item-top">
          <span>${skillEmoji(a.mode)} ${skillLabel(a.mode)} · ${levelLabel(a.level)}</span>
          <span>Band ${a.overallBand != null ? a.overallBand.toFixed(1) : "–"}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${((a.overallBand || 0) / 9) * 100}%"></div></div>
      </div>`
      )
      .join("");
  }

  function renderHome() {
    renderLevelRow();
    renderSkillGrid();
    renderResultsSummary();
  }

  el("btn-start-full-test").addEventListener("click", () => startFullTest(state.level));
  el("btn-start-short-test").addEventListener("click", () => startShortTest(state.level));

  /* ---------------- Queue / Ablauf ---------------- */
  function randomOf(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function pickItem(skill, level, task) {
    const banks = { reading: IELTS_READING, listening: IELTS_LISTENING, writing: IELTS_WRITING, speaking: IELTS_SPEAKING };
    const bank = banks[skill];
    let candidates = bank.filter((it) => it.level === level && (task == null || it.task === task));
    if (!candidates.length) candidates = bank.filter((it) => task == null || it.task === task);
    return randomOf(candidates);
  }

  function queueFor(skill, level) {
    if (skill === "writing") {
      return [
        { skill: "writing", item: pickItem("writing", level, 1) },
        { skill: "writing", item: pickItem("writing", level, 2) },
      ];
    }
    return [{ skill, item: pickItem(skill, level) }];
  }

  function startPractice(skill, level) {
    beginQueue(queueFor(skill, level), level, [], skill);
  }

  /* Reihenfolge wie beim echten Test: Listening → Reading → Writing → Speaking */
  function startFullTest(level) {
    const queue = [
      ...queueFor("listening", level),
      ...queueFor("reading", level),
      ...queueFor("writing", level),
      ...queueFor("speaking", level),
    ];
    beginQueue(queue, level, [], "full");
  }

  function startShortTest(level) {
    const queue = [...queueFor("listening", level), ...queueFor("reading", level)];
    beginQueue(queue, level, [], "short");
  }

  function exitToHome() {
    stopTimerAndSpeech();
    state.session = null;
    App.switchScreen("test-home");
  }

  function beginQueue(queue, level, completedResults, mode) {
    const [current, ...rest] = queue;
    state.session = {
      skill: current.skill,
      level,
      item: current.item,
      userAnswers: current.item.questions ? new Array(current.item.questions.length).fill(undefined) : [],
      startTime: Date.now(),
      mode,
      remainingQueue: rest,
      completedResults,
      timer: null,
    };

    if (current.skill === "writing") {
      IeltsWriting.start({ item: current.item, onDone: finishEntry, onExit: exitToHome });
    } else if (current.skill === "speaking") {
      IeltsSpeaking.start({ item: current.item, getRate: () => state.speechRate, onDone: finishEntry, onExit: exitToHome });
    } else {
      App.switchScreen("test-practice");
      renderPracticeScreen();
      startTimer();
    }
  }

  /* Ein Eintrag der Queue ist fertig -> nächsten starten oder Ergebnis zeigen */
  async function finishEntry(result, durationMs) {
    const s = state.session;
    if (!s) return;
    const completed = [
      ...s.completedResults,
      { skill: s.skill, item: s.item, result, durationMs: durationMs != null ? durationMs : Date.now() - s.startTime },
    ];

    if (s.remainingQueue.length > 0) {
      beginQueue(s.remainingQueue, s.level, completed, s.mode);
      return;
    }

    const groups = summarizeSkills(completed);
    const overallBand = IeltsEngine.overallBand(groups.map((g) => g.band));
    await saveAttempt(s.mode, s.level, completed, groups, overallBand);
    await renderResultScreen(completed, groups, s.mode, s.level, overallBand);
  }

  /* ---------------- Practice (Reading / Listening) ---------------- */
  function startTimer() {
    const s = state.session;
    const fill = el("test-timer-fill");
    const text = el("test-timer-text");
    const total = s.item.timeLimitSec;
    s.timer = IeltsEngine.createTimer(
      total,
      (remaining) => {
        text.textContent = IeltsEngine.formatTime(remaining);
        fill.style.width = `${Math.max(0, (remaining / total) * 100)}%`;
      },
      () => submitPractice()
    );
    s.timer.start();
  }

  function stopTimerAndSpeech() {
    if (state.session && state.session.timer) state.session.timer.stop();
    Speech.stop();
  }

  function wireSpeedRow(speedRow) {
    speedRow.querySelectorAll(".speed-chip").forEach((chip) => {
      chip.classList.toggle("selected", Number(chip.dataset.rate) === state.speechRate);
      chip.onclick = () => {
        state.speechRate = Number(chip.dataset.rate);
        speedRow.querySelectorAll(".speed-chip").forEach((c) => c.classList.remove("selected"));
        chip.classList.add("selected");
      };
    });
  }

  function renderPracticeScreen() {
    const s = state.session;
    const item = s.item;

    el("test-practice-title").textContent = `${skillEmoji(s.skill)} ${skillLabel(s.skill)} · ${levelLabel(s.level)}`;
    el("test-passage-title").textContent = item.title;

    const listenBtn = el("btn-test-listen");
    const transcriptBtn = el("btn-test-toggle-transcript");
    const textEl = el("test-passage-text");
    const speedRow = el("test-speed-row");

    if (s.skill === "reading") {
      listenBtn.classList.add("hidden");
      transcriptBtn.classList.add("hidden");
      speedRow.classList.add("hidden");
      textEl.textContent = item.text;
      textEl.classList.remove("hidden");
    } else {
      textEl.textContent = item.text;
      textEl.classList.add("hidden");
      transcriptBtn.textContent = "Transkript anzeigen";

      if (Speech.isSupported()) {
        listenBtn.classList.remove("hidden");
        listenBtn.onclick = () => Speech.speak(item.text, null, state.speechRate);
        speedRow.classList.remove("hidden");
        wireSpeedRow(speedRow);
      } else {
        listenBtn.classList.add("hidden");
        speedRow.classList.add("hidden");
      }
      transcriptBtn.classList.remove("hidden");
      transcriptBtn.onclick = () => {
        const nowHidden = textEl.classList.toggle("hidden");
        transcriptBtn.textContent = nowHidden ? "Transkript anzeigen" : "Transkript verbergen";
      };
    }

    const list = el("test-questions-list");
    list.innerHTML = "";
    item.questions.forEach((q, i) => list.appendChild(renderQuestionBlock(q, i)));

    el("btn-test-submit").textContent = s.remainingQueue.length > 0 ? "Weiter zum nächsten Teil" : "Abgeben";
  }

  function renderQuestionBlock(q, index) {
    const block = document.createElement("div");
    block.className = "test-question-block";

    const num = document.createElement("div");
    num.className = "test-question-num";
    num.textContent = `Frage ${index + 1}`;
    block.appendChild(num);

    const prompt = document.createElement("div");
    prompt.className = "test-question-prompt";
    prompt.textContent = q.prompt;
    block.appendChild(prompt);

    if (q.type === "mc" || q.type === "matching") {
      const opts = document.createElement("div");
      opts.className = "test-options";
      q.options.forEach((optText, i) => {
        const btn = document.createElement("button");
        btn.className = "test-option-btn";
        btn.textContent = optText;
        btn.addEventListener("click", () => {
          state.session.userAnswers[index] = i;
          opts.querySelectorAll(".test-option-btn").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
        });
        opts.appendChild(btn);
      });
      block.appendChild(opts);
    } else if (q.type === "tfng") {
      const row = document.createElement("div");
      row.className = "test-tfng-row";
      [
        ["true", "True"],
        ["false", "False"],
        ["not_given", "Not Given"],
      ].forEach(([value, label]) => {
        const btn = document.createElement("button");
        btn.className = "test-option-btn";
        btn.textContent = label;
        btn.addEventListener("click", () => {
          state.session.userAnswers[index] = value;
          row.querySelectorAll(".test-option-btn").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
        });
        row.appendChild(btn);
      });
      block.appendChild(row);
    } else if (q.type === "gap") {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "test-gap-input";
      input.placeholder = "Deine Antwort";
      input.addEventListener("input", (e) => {
        state.session.userAnswers[index] = e.target.value;
      });
      block.appendChild(input);
      const hint = document.createElement("div");
      hint.className = "test-gap-hint";
      hint.textContent = "Ein bis zwei Wörter aus dem Text.";
      block.appendChild(hint);
    }

    return block;
  }

  el("btn-test-exit").addEventListener("click", () => {
    if (confirm("Übung wirklich abbrechen?")) exitToHome();
  });

  el("btn-test-submit").addEventListener("click", () => submitPractice());

  function submitPractice() {
    const s = state.session;
    if (!s) return;
    stopTimerAndSpeech();
    const result = IeltsEngine.scoreAttempt(s.item.questions, s.userAnswers);
    finishEntry(result, Date.now() - s.startTime);
  }

  /* ---------------- Auswertung ---------------- */
  /* Fasst die Queue-Einträge je Bereich zusammen (Writing hat 2 Tasks; Task 2 zählt doppelt) */
  function summarizeSkills(completed) {
    const order = ["listening", "reading", "writing", "speaking"];
    const bySkill = {};
    completed.forEach((c) => {
      (bySkill[c.skill] = bySkill[c.skill] || []).push(c);
    });
    return order
      .filter((skill) => bySkill[skill])
      .map((skill) => {
        const entries = bySkill[skill];
        let band;
        if (skill === "writing" && entries.length > 1) {
          const t1 = entries.find((e) => e.item.task === 1);
          const t2 = entries.find((e) => e.item.task === 2);
          band = t1 && t2 ? roundHalf((t1.result.band + 2 * t2.result.band) / 3) : entries[0].result.band;
        } else {
          band = entries[0].result.band;
        }
        return { skill, entries, band, selfAssessed: SELF_ASSESSED.includes(skill) };
      });
  }

  function combineByType(completed) {
    const combined = {};
    completed.forEach((c) => {
      Object.entries(c.result.byType || {}).forEach(([type, v]) => {
        combined[type] = combined[type] || { correct: 0, total: 0 };
        combined[type].correct += v.correct;
        combined[type].total += v.total;
      });
    });
    return combined;
  }

  /* Durchschnitt je Kriterium über alle selbst eingeschätzten Einträge (z. B. Writing Task 1 + 2) */
  function criteriaAverages(completed) {
    const map = {};
    completed.forEach((c) => {
      (c.result.criteria || []).forEach((cr) => {
        const key = `${c.skill}.${cr.id}`;
        map[key] = map[key] || { key, skill: c.skill, label: cr.label, sum: 0, n: 0 };
        map[key].sum += cr.band;
        map[key].n += 1;
      });
    });
    const list = Object.values(map).map((m) => ({ ...m, avg: m.sum / m.n }));
    list.sort((a, b) => b.avg - a.avg);
    return { list, strongest: list[0] || null, weakest: list.length ? list[list.length - 1] : null };
  }

  async function saveAttempt(mode, level, completed, groups, overallBand) {
    const skillScores = {};
    groups.forEach((g) => {
      skillScores[g.skill] = g.band;
    });
    const durationMs = completed.reduce((sum, c) => sum + (c.durationMs || 0), 0);

    const typeAnalysis = IeltsEngine.analyzeByType(combineByType(completed));
    const crit = criteriaAverages(completed);

    const attempt = {
      id: `ielts-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      mode,
      level,
      skillScores,
      selfAssessed: groups.filter((g) => g.selfAssessed).map((g) => g.skill),
      overallBand,
      strengths: typeAnalysis.strongest ? typeAnalysis.strongest.label : crit.strongest ? `${skillLabel(crit.strongest.skill)}: ${crit.strongest.label}` : null,
      weaknesses: typeAnalysis.weakest ? typeAnalysis.weakest.label : crit.weakest ? `${skillLabel(crit.weakest.skill)}: ${crit.weakest.label}` : null,
      writing: completed
        .filter((c) => c.skill === "writing")
        .map((c) => ({ task: c.item.task, wordCount: c.result.writing.wordCount, text: c.result.writing.text })),
      durationMs,
    };
    await DB.put("ieltsAttempts", attempt);
    return attempt;
  }

  function suggestNextLevel(level, avgBand) {
    const idx = IELTS_LEVELS.findIndex((l) => l.id === level);
    if (avgBand >= 7.5 && idx < IELTS_LEVELS.length - 1) {
      return `Starke Leistung! Versuche als Nächstes das Niveau „${IELTS_LEVELS[idx + 1].label}".`;
    }
    if (avgBand < 5 && idx > 0) {
      return `Übe erstmal noch etwas auf Niveau „${IELTS_LEVELS[idx - 1].label}", um die Grundlagen zu festigen.`;
    }
    return null;
  }

  async function renderRecommendations(groups, typeAnalysis, crit, level, overallBand) {
    const items = [];

    if (typeAnalysis.weakest && typeAnalysis.weakest.total > 0 && typeAnalysis.weakest.rate < 1) {
      items.push(
        `Übe gezielt mehr Aufgaben vom Typ „${typeAnalysis.weakest.label}" – hier war deine Erfolgsquote mit ${Math.round(typeAnalysis.weakest.rate * 100)}% am niedrigsten.`
      );
    }

    if (crit.weakest && crit.weakest.avg < 8 && crit.weakest.avg !== crit.strongest.avg) {
      const tip = IELTS_TIPS[crit.weakest.key];
      items.push(
        `Dein schwächstes Kriterium (Selbsteinschätzung) ist ${skillLabel(crit.weakest.skill)} – ${crit.weakest.label} (Ø Band ${crit.weakest.avg.toFixed(1)}).${tip ? " " + tip : ""}`
      );
    }

    if (groups.length > 1) {
      const sorted = groups.slice().sort((a, b) => a.band - b.band);
      const weakest = sorted[0];
      const strongest = sorted[sorted.length - 1];
      if (weakest.band !== strongest.band) {
        items.push(
          `Dein ${skillLabel(weakest.skill)}-Ergebnis (Band ${weakest.band.toFixed(1)}) war schwächer als dein ${skillLabel(strongest.skill)}-Ergebnis (Band ${strongest.band.toFixed(1)}) – hier lohnt sich gezieltes Üben.`
        );
      }
    }

    if (groups.some((g) => g.skill === "writing")) {
      const w = groups.find((g) => g.skill === "writing");
      const short = w.entries.filter((e) => e.result.writing && e.result.writing.wordCount < e.item.minWords);
      if (short.length) {
        items.push("Du hast das Wort-Minimum bei mindestens einer Writing-Aufgabe nicht erreicht – im echten Test führt das zu Punktabzug. Übe, deinen Text im Zeitlimit auf die Mindestlänge zu bringen.");
      }
    }

    const nextLevelTip = suggestNextLevel(level, overallBand != null ? overallBand : 0);
    if (nextLevelTip) items.push(nextLevelTip);

    try {
      const cards = await DB.getAll("cards");
      const difficult = Review.getDifficultCards(cards, { minAttempts: 3 });
      if (difficult.length > 0) {
        const catGroups = Review.groupByCategory(difficult);
        const catId = Object.keys(catGroups)[0];
        const categories = await Categories.all();
        const catInfo = categories.find((c) => c.id === catId);
        const catLabel = catInfo ? `${catInfo.emoji} ${catInfo.name}` : catId;
        items.push(
          `Du hast auch bei Vokabeln der Kategorie „${catLabel}" Nachholbedarf. Ein Blick in „🧠 Schwierig" – oder die neue Tipp-Übung auf der Startseite – könnte dein Ergebnis zusätzlich verbessern.`
        );
      }
    } catch (err) {
      /* Vokabel-Empfehlung ist optional — Testergebnis funktioniert auch ohne */
    }

    el("test-recommendations").innerHTML =
      items.map((text) => `<div class="recommendation-item">💡 ${text}</div>`).join("") ||
      `<div class="empty-state">Weiter so! Aktuell keine besonderen Schwächen erkennbar.</div>`;
  }

  function breakdownRow(g) {
    let right;
    let sub = "";
    if (g.selfAssessed) {
      right = `Band ${g.band.toFixed(1)} · Selbsteinschätzung`;
      if (g.skill === "writing") {
        sub = g.entries.map((e) => `Task ${e.item.task}: Band ${e.result.band.toFixed(1)} (${e.result.writing.wordCount} Wörter)`).join(" · ");
      } else {
        sub = g.entries[0].result.criteria.map((c) => `${c.label.replace("Grammatical Range and Accuracy", "Grammar")}: ${c.band}`).join(" · ");
      }
    } else {
      const r = g.entries[0].result;
      right = `Band ${g.band.toFixed(1)} · ${r.correct}/${r.total} richtig`;
    }
    return `
      <div class="progress-item">
        <div class="progress-item-top"><span>${skillEmoji(g.skill)} ${skillLabel(g.skill)}</span><span>${right}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${(g.band / 9) * 100}%"></div></div>
        ${sub ? `<div class="check-detail" style="margin-top:6px">${sub}</div>` : ""}
      </div>`;
  }

  async function renderResultScreen(completed, groups, mode, level, overallBand) {
    el("test-overall-band").textContent = overallBand != null ? overallBand.toFixed(1) : "–";
    el("test-result-emoji").textContent = overallBand >= 7 ? "🎉" : overallBand >= 5.5 ? "👍" : "💪";
    el("test-result-title").textContent =
      mode === "full" ? "Full IELTS Test — Ergebnis" : mode === "short" ? "Kurztest — Ergebnis" : `${skillLabel(mode)} — Ergebnis`;

    el("test-skill-breakdown").innerHTML = groups.map(breakdownRow).join("");

    const typeAnalysis = IeltsEngine.analyzeByType(combineByType(completed));
    const crit = criteriaAverages(completed);

    const blocks = [];
    if (typeAnalysis.strongest) {
      blocks.push(`<div class="sw-block"><div class="sw-label">Stärkster Fragetyp (Reading/Listening)</div><div class="sw-value">${typeAnalysis.strongest.label} (${Math.round(typeAnalysis.strongest.rate * 100)}%)</div></div>`);
      blocks.push(`<div class="sw-block"><div class="sw-label">Schwächster Fragetyp (Reading/Listening)</div><div class="sw-value">${typeAnalysis.weakest.label} (${Math.round(typeAnalysis.weakest.rate * 100)}%)</div></div>`);
    }
    if (crit.strongest && crit.strongest.avg !== crit.weakest.avg) {
      blocks.push(`<div class="sw-block"><div class="sw-label">Stärkstes Kriterium (Selbsteinschätzung)</div><div class="sw-value">${skillLabel(crit.strongest.skill)} – ${crit.strongest.label} (Ø ${crit.strongest.avg.toFixed(1)})</div></div>`);
      blocks.push(`<div class="sw-block"><div class="sw-label">Schwächstes Kriterium (Selbsteinschätzung)</div><div class="sw-value">${skillLabel(crit.weakest.skill)} – ${crit.weakest.label} (Ø ${crit.weakest.avg.toFixed(1)})</div></div>`);
    }
    el("test-strengths-weaknesses").innerHTML = blocks.join("") || `<div class="empty-state">–</div>`;

    await renderRecommendations(groups, typeAnalysis, crit, level, overallBand);

    state.session = null;
    App.switchScreen("test-result");
  }

  el("btn-test-result-home").addEventListener("click", () => App.switchScreen("test-home"));

  return { renderHome };
})();
