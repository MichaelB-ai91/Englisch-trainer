/* ielts-engine.js — Auswertung für den TEST-Bereich: Fragetyp-Prüfung, Timer,
   Score-zu-Band-Umrechnung (eigene Näherungstabelle, keine offizielle Cambridge-Tabelle),
   Stärken-/Schwächen-Analyse nach Fragetyp. */

const IeltsEngine = (() => {
  const TYPE_LABELS = {
    mc: "Multiple Choice",
    tfng: "Richtig/Falsch/Nicht angegeben",
    matching: "Überschriften zuordnen",
    gap: "Lückentext",
  };

  /* Eigene Näherungstabelle: Prozent richtig -> ungefährer IELTS-Band-Score.
     Bewusst KEINE Kopie der offiziellen Cambridge-Konvertierungstabelle. */
  const BAND_TABLE = [
    { min: 97, band: 9.0 },
    { min: 90, band: 8.5 },
    { min: 83, band: 8.0 },
    { min: 75, band: 7.5 },
    { min: 67, band: 7.0 },
    { min: 60, band: 6.5 },
    { min: 52, band: 6.0 },
    { min: 44, band: 5.5 },
    { min: 36, band: 5.0 },
    { min: 28, band: 4.5 },
    { min: 20, band: 4.0 },
    { min: 12, band: 3.5 },
    { min: 0, band: 3.0 },
  ];

  function normalizeText(s) {
    return String(s || "")
      .toLowerCase()
      .trim()
      .replace(/[.,!?;:"'`]/g, "")
      .replace(/\s+/g, " ");
  }

  function checkAnswer(question, userAnswer) {
    switch (question.type) {
      case "mc":
      case "matching":
        return userAnswer === question.correctIndex;
      case "tfng":
        return userAnswer === question.correctAnswer;
      case "gap": {
        const accepted = [question.answer, ...(question.altAnswers || [])].map(normalizeText);
        return accepted.includes(normalizeText(userAnswer));
      }
      default:
        return false;
    }
  }

  function percentToBand(percent) {
    for (const row of BAND_TABLE) {
      if (percent >= row.min) return row.band;
    }
    return 3.0;
  }

  function scoreAttempt(questions, userAnswers) {
    const byType = {};
    let correct = 0;

    questions.forEach((q, i) => {
      const isCorrect = checkAnswer(q, userAnswers[i]);
      if (isCorrect) correct++;
      byType[q.type] = byType[q.type] || { correct: 0, total: 0 };
      byType[q.type].total++;
      if (isCorrect) byType[q.type].correct++;
    });

    const total = questions.length;
    const percent = total ? Math.round((correct / total) * 100) : 0;
    const band = percentToBand(percent);

    return { correct, total, percent, band, byType };
  }

  function analyzeByType(byType) {
    const entries = Object.entries(byType).map(([type, v]) => ({
      type,
      label: TYPE_LABELS[type] || type,
      rate: v.total ? v.correct / v.total : 0,
      correct: v.correct,
      total: v.total,
    }));
    entries.sort((a, b) => b.rate - a.rate);
    return {
      strongest: entries[0] || null,
      weakest: entries[entries.length - 1] || null,
      entries,
    };
  }

  function overallBand(bands) {
    const valid = bands.filter((b) => typeof b === "number");
    if (!valid.length) return null;
    const avg = valid.reduce((s, b) => s + b, 0) / valid.length;
    return Math.round(avg * 2) / 2;
  }

  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds));
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min}:${String(sec).padStart(2, "0")}`;
  }

  /* ---------- Writing: einfache Heuristik-Checks (nur Orientierung, KEINE echte Bewertung) ---------- */
  const CONNECTORS = [
    "however", "moreover", "furthermore", "in addition", "therefore", "consequently", "as a result",
    "for example", "for instance", "on the other hand", "in contrast", "by contrast", "in conclusion",
    "to sum up", "overall", "firstly", "secondly", "finally", "although", "whereas", "nevertheless",
    "besides", "in particular", "such as", "because", "so that", "in my opinion", "in my view",
    "while", "compared with", "respectively", "taken together", "in general", "in total",
  ];

  function countWords(text) {
    const m = String(text || "").trim().match(/[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'’-]*/g);
    return m ? m.length : 0;
  }

  function analyzeWriting(text, task, minWords) {
    const clean = String(text || "");
    const lower = clean.toLowerCase();
    const words = countWords(clean);
    const paragraphs = clean.split(/\n+/).map((s) => s.trim()).filter(Boolean).length;
    const sentences = clean.split(/[.!?]+(?:\s|$)/).map((s) => s.trim()).filter(Boolean).length;
    const avgSentence = sentences ? words / sentences : 0;
    const wordList = (lower.match(/[a-zà-ÿ'’-]+/g) || []);
    const unique = new Set(wordList).size;
    const varietyPct = wordList.length ? Math.round((unique / wordList.length) * 100) : 0;
    const foundConnectors = CONNECTORS.filter((c) => new RegExp(`\\b${c}\\b`).test(lower));
    const numbers = (clean.match(/\d[\d,.]*/g) || []).length;
    const hasConclusion = /(in conclusion|to sum up|to conclude|overall|in summary)/.test(lower);

    const checks = [
      { ok: words >= minWords, label: "Wortanzahl", detail: `${words} Wörter (Minimum: ${minWords})` },
      {
        ok: paragraphs >= (task === 1 ? 2 : 3),
        label: "Absätze",
        detail: `${paragraphs} Absatz/Absätze (empfohlen: mindestens ${task === 1 ? 2 : 3}; Absatz = Zeilenumbruch)`,
      },
      {
        ok: foundConnectors.length >= (task === 1 ? 2 : 4),
        label: "Verbindungswörter",
        detail: foundConnectors.length
          ? `${foundConnectors.length} verschiedene: ${foundConnectors.slice(0, 8).join(", ")}`
          : "keine typischen Verbindungswörter gefunden",
      },
      {
        ok: avgSentence >= 12 && avgSentence <= 28,
        label: "Satzlänge",
        detail: `durchschnittlich ${avgSentence.toFixed(1)} Wörter pro Satz (günstig: ca. 12–28)`,
      },
      {
        ok: varietyPct >= 50,
        label: "Wortvielfalt",
        detail: `${varietyPct}% verschiedene Wörter (ab ca. 50% gut)`,
      },
    ];
    if (task === 1) {
      checks.push({ ok: numbers >= 4, label: "Daten genannt", detail: `${numbers} Zahlenangaben im Text (mindestens 4 empfohlen)` });
    } else {
      checks.push({ ok: hasConclusion, label: "Schluss", detail: hasConclusion ? "Schlussformulierung gefunden" : "keine Schlussformulierung (z. B. In conclusion) gefunden" });
    }
    return { words, paragraphs, sentences, checks };
  }

  /* Countdown-Timer: onTick(remainingSeconds) läuft jede Sekunde, onExpire() bei Ablauf. */
  function createTimer(seconds, onTick, onExpire) {
    let remaining = seconds;
    let intervalId = null;
    return {
      start() {
        onTick(remaining);
        intervalId = setInterval(() => {
          remaining -= 1;
          onTick(remaining);
          if (remaining <= 0) {
            clearInterval(intervalId);
            intervalId = null;
            onExpire();
          }
        }, 1000);
      },
      stop() {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      },
      remaining() {
        return remaining;
      },
    };
  }

  return {
    TYPE_LABELS,
    normalizeText,
    checkAnswer,
    percentToBand,
    scoreAttempt,
    analyzeByType,
    overallBand,
    formatTime,
    createTimer,
    countWords,
    analyzeWriting,
  };
})();
