/* ielts-speaking.js — Speaking-Test (Part 1–3) mit Prüfer-Stimme (Sprachausgabe),
   Mikrofon-Aufnahme (MediaRecorder), Wiedergabe und Selbsteinschätzung nach IELTS-Kriterien.
   Aufnahmen bleiben nur im Arbeitsspeicher für die aktuelle Übung und werden NICHT gespeichert oder hochgeladen.
   Wird von IeltsApp gestartet: IeltsSpeaking.start({ item, getRate, onDone, onExit }). */

const IeltsSpeaking = (() => {
  const el = (id) => document.getElementById(id);
  let ctx = null;

  const PREP_SECONDS = 60;
  const MAX_SECONDS = { 1: 45, 2: 120, 3: 75 };

  function buildSteps(item) {
    const steps = [];
    const n1 = item.part1.questions.length;
    item.part1.questions.forEach((q, i) =>
      steps.push({ type: "q", part: 1, label: `Part 1 · Frage ${i + 1}/${n1} · ${item.part1.topic}`, text: q, maxSec: MAX_SECONDS[1] })
    );
    steps.push({ type: "prep", part: 2, label: "Part 2 · Vorbereitung (1 Minute)", text: item.part2.prompt });
    steps.push({ type: "talk", part: 2, label: "Part 2 · Sprich 1–2 Minuten", text: item.part2.prompt, maxSec: MAX_SECONDS[2] });
    const n3 = item.part3.questions.length;
    item.part3.questions.forEach((q, i) =>
      steps.push({ type: "q", part: 3, label: `Part 3 · Frage ${i + 1}/${n3} · ${item.part3.topic}`, text: q, maxSec: MAX_SECONDS[3] })
    );
    return steps;
  }

  /* ---------- Mikrofon ---------- */
  async function ensureMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      ctx.micError = "Dieser Browser unterstützt keine Aufnahme. Du kannst trotzdem laut sprechen und dich danach selbst einschätzen.";
      return;
    }
    try {
      ctx.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      ctx.micError = "Kein Zugriff auf das Mikrofon (Berechtigung verweigert?). Du kannst trotzdem laut sprechen und dich danach selbst einschätzen.";
    }
    if (ctx && ctx.phase === "steps") updateRecordUi();
  }

  function stopStream() {
    if (ctx && ctx.stream) {
      ctx.stream.getTracks().forEach((t) => t.stop());
      ctx.stream = null;
    }
  }

  function clearTick() {
    if (ctx && ctx.tickId) {
      clearInterval(ctx.tickId);
      ctx.tickId = null;
    }
  }

  function isRecording() {
    return ctx && ctx.recorder && ctx.recorder.state === "recording";
  }

  function startRecording() {
    if (!ctx.stream || isRecording()) return;
    const step = ctx.steps[ctx.index];
    const stepIdx = ctx.index;
    const chunks = [];
    const recorder = new MediaRecorder(ctx.stream);
    ctx.recorder = recorder;
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      const url = URL.createObjectURL(blob);
      const seconds = Math.round((Date.now() - startedAt) / 1000);
      if (!ctx) {
        URL.revokeObjectURL(url);
        return;
      }
      if (ctx.recordings[stepIdx] && ctx.recordings[stepIdx].url) URL.revokeObjectURL(ctx.recordings[stepIdx].url);
      ctx.recordings[stepIdx] = { label: step.label, url, seconds };
      if (ctx.index === stepIdx && ctx.phase === "steps") showPlayback(url);
    };
    const startedAt = Date.now();
    recorder.start();

    el("btn-speaking-record").textContent = "⏹ Aufnahme stoppen";
    el("btn-speaking-record").classList.add("recording");
    el("speaking-rec-status").textContent = "● Aufnahme läuft …";
    el("speaking-audio").classList.add("hidden");

    clearTick();
    ctx.tickId = setInterval(() => {
      const sec = Math.round((Date.now() - startedAt) / 1000);
      el("speaking-timer-text").textContent = `${IeltsEngine.formatTime(sec)} / ${IeltsEngine.formatTime(step.maxSec)}`;
      if (sec >= step.maxSec) stopRecording();
    }, 250);
  }

  function stopRecording() {
    clearTick();
    if (isRecording()) ctx.recorder.stop();
    el("btn-speaking-record").textContent = "⏺ Neu aufnehmen";
    el("btn-speaking-record").classList.remove("recording");
    el("speaking-rec-status").textContent = "Aufnahme gespeichert – anhören oder neu aufnehmen.";
  }

  function showPlayback(url) {
    const audio = el("speaking-audio");
    audio.src = url;
    audio.classList.remove("hidden");
  }

  /* ---------- Schritte ---------- */
  function updateRecordUi() {
    const hint = el("speaking-mic-hint");
    const recBtn = el("btn-speaking-record");
    if (ctx.micError) {
      hint.textContent = ctx.micError;
      hint.classList.remove("hidden");
      recBtn.classList.add("hidden");
      el("speaking-rec-status").textContent = "Sprich deine Antwort laut (ohne Aufnahme).";
    } else {
      hint.classList.add("hidden");
      recBtn.classList.toggle("hidden", !ctx.stream);
      if (!ctx.stream) el("speaking-rec-status").textContent = "Mikrofon wird angefragt …";
    }
  }

  function renderStep() {
    clearTick();
    Speech.stop();
    const step = ctx.steps[ctx.index];
    const isLast = ctx.index === ctx.steps.length - 1;

    el("speaking-title").textContent = "🎤 Speaking";
    el("speaking-part-label").textContent = step.label;
    el("speaking-progress-fill").style.width = `${(ctx.index / ctx.steps.length) * 100}%`;
    el("speaking-timer-text").textContent = "";

    const card = el("speaking-card");
    if (step.type === "q") {
      card.innerHTML = `<div class="speaking-q"></div>`;
      card.querySelector(".speaking-q").textContent = step.text;
    } else {
      const item = ctx.item;
      card.innerHTML = `<div class="cue-title">Part 2 · Cue Card</div><div class="speaking-q"></div><div class="cue-say">You should say:</div><ul class="cue-list"></ul>`;
      card.querySelector(".speaking-q").textContent = item.part2.prompt;
      const ul = card.querySelector(".cue-list");
      item.part2.points.forEach((p) => {
        const li = document.createElement("li");
        li.textContent = p;
        ul.appendChild(li);
      });
    }

    const prepBox = el("speaking-prep");
    const recBox = el("speaking-record");
    const nextBtn = el("btn-speaking-next");

    if (step.type === "prep") {
      prepBox.classList.remove("hidden");
      recBox.classList.add("hidden");
      el("speaking-notes").value = ctx.notes || "";
      nextBtn.textContent = "Jetzt sprechen →";
      let remaining = PREP_SECONDS;
      el("speaking-timer-text").textContent = IeltsEngine.formatTime(remaining);
      ctx.tickId = setInterval(() => {
        remaining -= 1;
        el("speaking-timer-text").textContent = IeltsEngine.formatTime(remaining);
        if (remaining <= 0) next();
      }, 1000);
    } else {
      prepBox.classList.add("hidden");
      recBox.classList.remove("hidden");
      nextBtn.textContent = isLast ? "Zur Auswertung →" : "Weiter →";
      el("btn-speaking-record").textContent = "⏺ Aufnahme starten";
      el("btn-speaking-record").classList.remove("recording");
      el("speaking-rec-status").textContent = "Bereit.";
      const existing = ctx.recordings[ctx.index];
      if (existing && existing.url) {
        showPlayback(existing.url);
        el("btn-speaking-record").textContent = "⏺ Neu aufnehmen";
        el("speaking-rec-status").textContent = "Aufnahme gespeichert – anhören oder neu aufnehmen.";
      } else {
        el("speaking-audio").classList.add("hidden");
        el("speaking-audio").removeAttribute("src");
      }
      el("speaking-hint-time").textContent = `Max. ${IeltsEngine.formatTime(step.maxSec)} Min.`;
      updateRecordUi();
    }
    el("btn-speaking-ask").classList.toggle("hidden", !Speech.isSupported());
    window.scrollTo(0, 0);
  }

  function next() {
    if (!ctx || ctx.phase !== "steps") return;
    const step = ctx.steps[ctx.index];
    if (step.type === "prep") ctx.notes = el("speaking-notes").value;
    if (isRecording()) stopRecording();
    clearTick();
    if (ctx.index >= ctx.steps.length - 1) {
      enterReview();
      return;
    }
    ctx.index += 1;
    renderStep();
  }

  /* ---------- Auswertung ---------- */
  function enterReview() {
    ctx.phase = "review";
    clearTick();
    Speech.stop();
    stopStream();
    el("speaking-steps").classList.add("hidden");
    el("speaking-review").classList.remove("hidden");
    el("speaking-progress-fill").style.width = "100%";
    el("speaking-timer-text").textContent = "";
    el("speaking-title").textContent = "🎤 Speaking · Auswertung";

    // Aufnahmen kurz verzögert auflisten, damit onstop der letzten Aufnahme sicher durch ist
    setTimeout(renderRecordingList, 150);

    el("speaking-sample").textContent = ctx.item.part2.sample;
    el("speaking-sample").classList.add("hidden");
    el("btn-speaking-toggle-sample").textContent = "Beispielantwort Part 2 anzeigen";

    const btn = el("btn-speaking-next");
    btn.textContent = "Fertig – Einschätzung speichern";
    btn.disabled = true;
    IeltsSelfAssess.render(el("speaking-criteria"), IELTS_CRITERIA.speaking, ctx.ratings, (complete) => {
      btn.disabled = !complete;
    });
    window.scrollTo(0, 0);
  }

  function renderRecordingList() {
    if (!ctx || ctx.phase !== "review") return;
    const list = el("speaking-recordings");
    list.innerHTML = "";
    const recs = ctx.recordings.filter(Boolean);
    if (!recs.length) {
      list.innerHTML = `<div class="empty-state">${ctx.micError ? "Ohne Aufnahme gesprochen." : "Keine Aufnahmen vorhanden."}</div>`;
      return;
    }
    recs.forEach((r) => {
      const row = document.createElement("div");
      row.className = "recording-row";
      const label = document.createElement("div");
      label.className = "recording-label";
      label.textContent = `${r.label} (${r.seconds}s)`;
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.src = r.url;
      row.appendChild(label);
      row.appendChild(audio);
      list.appendChild(row);
    });
  }

  function cleanup(revoke) {
    clearTick();
    Speech.stop();
    if (ctx && isRecording()) {
      try { ctx.recorder.stop(); } catch (e) { /* ignorieren */ }
    }
    stopStream();
    if (revoke && ctx) ctx.recordings.forEach((r) => r && r.url && URL.revokeObjectURL(r.url));
  }

  function finish() {
    if (!ctx || ctx.phase !== "review") return;
    if (!IeltsSelfAssess.isComplete(IELTS_CRITERIA.speaking, ctx.ratings)) return;
    const result = IeltsSelfAssess.buildResult(IELTS_CRITERIA.speaking, ctx.ratings, {
      speaking: { recordings: ctx.recordings.filter(Boolean).length, hadMic: !ctx.micError },
    });
    const done = ctx.onDone;
    const durationMs = Date.now() - ctx.startTime;
    cleanup(true);
    ctx = null;
    done(result, durationMs);
  }

  function abort() {
    if (!ctx) return;
    cleanup(true);
    ctx = null;
  }

  function start({ item, getRate, onDone, onExit }) {
    if (ctx) abort();
    ctx = {
      item, getRate, onDone, onExit,
      steps: buildSteps(item), index: 0, phase: "steps",
      recordings: [], ratings: {}, notes: "", stream: null, recorder: null, tickId: null, micError: null,
      startTime: Date.now(),
    };
    el("speaking-steps").classList.remove("hidden");
    el("speaking-review").classList.add("hidden");
    el("btn-speaking-next").disabled = false;
    App.switchScreen("test-speaking");
    renderStep();
    ensureMic();
  }

  /* ---------- Events ---------- */
  el("btn-speaking-ask").addEventListener("click", () => {
    if (!ctx) return;
    const step = ctx.steps[ctx.index];
    Speech.speak(step.text, null, ctx.getRate ? ctx.getRate() : 1);
  });

  el("btn-speaking-record").addEventListener("click", () => {
    if (!ctx) return;
    if (isRecording()) stopRecording();
    else startRecording();
  });

  el("btn-speaking-next").addEventListener("click", () => {
    if (!ctx) return;
    if (ctx.phase === "steps") next();
    else finish();
  });

  el("btn-speaking-toggle-sample").addEventListener("click", () => {
    const hidden = el("speaking-sample").classList.toggle("hidden");
    el("btn-speaking-toggle-sample").textContent = hidden ? "Beispielantwort Part 2 anzeigen" : "Beispielantwort Part 2 verbergen";
  });

  el("btn-speaking-exit").addEventListener("click", () => {
    if (!ctx) return;
    if (confirm("Speaking-Übung wirklich abbrechen? Aufnahmen gehen verloren.")) {
      const exit = ctx.onExit;
      abort();
      exit();
    }
  });

  return { start, abort };
})();
