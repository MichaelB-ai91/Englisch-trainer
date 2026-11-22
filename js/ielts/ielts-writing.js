/* ielts-writing.js — Writing-Test (Task 1 / Task 2) mit Timer, Wortzähler,
   Auto-Check (Heuristik), Musterantwort und Selbsteinschätzung nach IELTS-Kriterien.
   Wird von IeltsApp gestartet: IeltsWriting.start({ item, onDone, onExit }). */

const IeltsWriting = (() => {
  const el = (id) => document.getElementById(id);
  let ctx = null;

  function renderTable(container, data) {
    container.innerHTML = "";
    if (!data) {
      container.classList.add("hidden");
      return;
    }
    const caption = document.createElement("div");
    caption.className = "data-caption";
    caption.textContent = data.caption;
    const table = document.createElement("table");
    table.className = "data-table";
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    data.headers.forEach((h) => {
      const th = document.createElement("th");
      th.textContent = h;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    data.rows.forEach((row) => {
      const tr = document.createElement("tr");
      row.forEach((cell) => {
        const td = document.createElement("td");
        td.textContent = typeof cell === "number" ? cell.toLocaleString("en-US") : cell;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    container.appendChild(caption);
    container.appendChild(table);
    container.classList.remove("hidden");
  }

  function updateCount() {
    const words = IeltsEngine.countWords(el("writing-input").value);
    const min = ctx.item.minWords;
    const counter = el("writing-count");
    counter.textContent = `${words} Wörter (Minimum ${min})`;
    counter.classList.toggle("ok", words >= min);
  }

  function start({ item, onDone, onExit }) {
    ctx = { item, onDone, onExit, phase: "work", ratings: {}, startTime: Date.now(), timer: null };

    el("writing-title").textContent = `✍️ Writing · Task ${item.task}`;
    el("writing-task-title").textContent = item.title;
    el("writing-min-hint").textContent = `Mindestens ${item.minWords} Wörter · Zeitlimit ${IeltsEngine.formatTime(item.timeLimitSec)} Min.`;
    el("writing-prompt").textContent = item.prompt;
    renderTable(el("writing-data"), item.data);

    const input = el("writing-input");
    input.value = "";
    input.disabled = false;
    el("writing-work").classList.remove("hidden");
    el("writing-review").classList.add("hidden");
    el("btn-writing-submit").textContent = "Abgeben";
    el("btn-writing-submit").disabled = false;
    updateCount();

    App.switchScreen("test-writing");

    const fill = el("writing-timer-fill");
    const text = el("writing-timer-text");
    const total = item.timeLimitSec;
    ctx.timer = IeltsEngine.createTimer(
      total,
      (remaining) => {
        text.textContent = IeltsEngine.formatTime(remaining);
        fill.style.width = `${Math.max(0, (remaining / total) * 100)}%`;
      },
      () => enterReview()
    );
    ctx.timer.start();
  }

  function enterReview() {
    if (!ctx || ctx.phase !== "work") return;
    ctx.phase = "review";
    ctx.timer.stop();
    const item = ctx.item;
    const text = el("writing-input").value;
    ctx.text = text;
    ctx.durationMs = Date.now() - ctx.startTime;
    const analysis = IeltsEngine.analyzeWriting(text, item.task, item.minWords);
    ctx.analysis = analysis;

    el("writing-work").classList.add("hidden");
    el("writing-review").classList.remove("hidden");
    window.scrollTo(0, 0);

    el("writing-yourtext").textContent = text.trim() ? text : "(Kein Text geschrieben)";
    el("writing-autocheck").innerHTML = analysis.checks
      .map(
        (c) => `<div class="check-item ${c.ok ? "ok" : "warn"}"><span class="check-icon">${c.ok ? "✓" : "!"}</span><div><strong>${c.label}</strong><div class="check-detail">${c.detail}</div></div></div>`
      )
      .join("");

    el("writing-model").textContent = item.model;
    el("writing-model").classList.add("hidden");
    el("btn-writing-toggle-model").textContent = "Musterantwort anzeigen";

    const btn = el("btn-writing-submit");
    btn.textContent = "Fertig – Einschätzung speichern";
    btn.disabled = true;
    IeltsSelfAssess.render(el("writing-criteria"), IELTS_CRITERIA.writing, ctx.ratings, (complete) => {
      btn.disabled = !complete;
    });
  }

  function finish() {
    if (!ctx || ctx.phase !== "review") return;
    if (!IeltsSelfAssess.isComplete(IELTS_CRITERIA.writing, ctx.ratings)) return;
    const result = IeltsSelfAssess.buildResult(IELTS_CRITERIA.writing, ctx.ratings, {
      writing: { task: ctx.item.task, wordCount: ctx.analysis.words, text: ctx.text },
    });
    const done = ctx.onDone;
    const durationMs = ctx.durationMs;
    ctx = null;
    done(result, durationMs);
  }

  function abort() {
    if (ctx && ctx.timer) ctx.timer.stop();
    ctx = null;
  }

  el("writing-input").addEventListener("input", () => {
    if (ctx && ctx.phase === "work") updateCount();
  });

  el("btn-writing-submit").addEventListener("click", () => {
    if (!ctx) return;
    if (ctx.phase === "work") {
      const words = IeltsEngine.countWords(el("writing-input").value);
      if (words < ctx.item.minWords && !confirm(`Du hast erst ${words} von mindestens ${ctx.item.minWords} Wörtern geschrieben. Trotzdem abgeben?`)) return;
      enterReview();
    } else {
      finish();
    }
  });

  el("btn-writing-toggle-model").addEventListener("click", () => {
    const hidden = el("writing-model").classList.toggle("hidden");
    el("btn-writing-toggle-model").textContent = hidden ? "Musterantwort anzeigen" : "Musterantwort verbergen";
  });

  el("btn-writing-exit").addEventListener("click", () => {
    if (!ctx) return;
    if (confirm("Writing-Übung wirklich abbrechen? Dein Text geht verloren.")) {
      const exit = ctx.onExit;
      abort();
      exit();
    }
  });

  return { start, abort };
})();
