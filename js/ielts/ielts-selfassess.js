/* ielts-selfassess.js — Selbsteinschätzung nach IELTS-Kriterien (Writing & Speaking).
   Zeigt je Kriterium Band-Chips (3–9) und die passende Kurzbeschreibung.
   Es gibt bewusst keine automatische Bewertung: Die Band-Zahl kommt von der Nutzerin / dem Nutzer. */

const IeltsSelfAssess = (() => {
  const BANDS = [3, 4, 5, 6, 7, 8, 9];
  const LOW_TEXT = "Sehr große Schwierigkeiten – deutlich unter Band 4.";

  function descriptor(criterion, band) {
    if (band <= 3) return LOW_TEXT;
    return criterion.descriptors[band] || "";
  }

  function isComplete(criteria, ratings) {
    return criteria.every((c) => typeof ratings[c.id] === "number");
  }

  function computeBand(criteria, ratings) {
    if (!isComplete(criteria, ratings)) return null;
    const avg = criteria.reduce((sum, c) => sum + ratings[c.id], 0) / criteria.length;
    return Math.round(avg * 2) / 2;
  }

  /* container: Ziel-Element, criteria: Array aus IELTS_CRITERIA, ratings: Objekt {id: band},
     onChange(complete, band) wird nach jeder Auswahl aufgerufen. */
  function render(container, criteria, ratings, onChange) {
    container.innerHTML = "";
    criteria.forEach((c) => {
      const block = document.createElement("div");
      block.className = "criteria-block";

      const title = document.createElement("div");
      title.className = "criteria-title";
      title.textContent = c.label;
      block.appendChild(title);

      const hint = document.createElement("div");
      hint.className = "criteria-hint";
      hint.textContent = c.hint;
      block.appendChild(hint);

      const chips = document.createElement("div");
      chips.className = "band-chips";
      const desc = document.createElement("div");
      desc.className = "criteria-desc";
      desc.textContent = "Wähle ein Band.";

      BANDS.forEach((band) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "band-chip" + (ratings[c.id] === band ? " selected" : "");
        chip.textContent = band === 3 ? "≤3" : String(band);
        chip.addEventListener("click", () => {
          ratings[c.id] = band;
          chips.querySelectorAll(".band-chip").forEach((b) => b.classList.remove("selected"));
          chip.classList.add("selected");
          desc.textContent = `Band ${band === 3 ? "≤3" : band}: ${descriptor(c, band)}`;
          onChange(isComplete(criteria, ratings), computeBand(criteria, ratings));
        });
        chips.appendChild(chip);
      });
      if (typeof ratings[c.id] === "number") desc.textContent = `Band ${ratings[c.id]}: ${descriptor(c, ratings[c.id])}`;

      block.appendChild(chips);
      block.appendChild(desc);
      container.appendChild(block);
    });
    onChange(isComplete(criteria, ratings), computeBand(criteria, ratings));
  }

  /* Ergebnis-Objekt für IeltsApp: gleiche Felder wie bei objektiven Tests, plus Kriterien */
  function buildResult(criteria, ratings, extra) {
    const band = computeBand(criteria, ratings);
    return Object.assign(
      {
        band,
        percent: Math.round((band / 9) * 100),
        correct: null,
        total: null,
        byType: {},
        selfAssessed: true,
        criteria: criteria.map((c) => ({ id: c.id, label: c.label, band: ratings[c.id] })),
      },
      extra || {}
    );
  }

  return { render, computeBand, isComplete, buildResult };
})();
