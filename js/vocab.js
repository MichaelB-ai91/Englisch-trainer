/* vocab.js — Eigener Bereich "Vokabeln": Päckchen lernen (Karteikarten mit Aussprache),
   dieselben Wörter selbst schreiben (nutzt den Tipp-Modus aus app.js) und alle Vokabeln
   durchsuchen. Das Ansehen der Karten zählt nicht in die Statistik, das Schreiben schon. */

const Vocab = (() => {
  const el = (id) => document.getElementById(id);
  const PAGE_SIZE = 30;

  const state = {
    category: "__all__",
    type: "word", // "word" | "sentence" | "all"
    size: 10,
    cards: [],
    categories: [],
    pack: [],
    index: 0,
    hideGerman: false,
    revealed: false,
    shown: PAGE_SIZE,
  };

  function filteredCards() {
    return state.cards.filter(
      (c) =>
        (state.category === "__all__" || c.category === state.category) &&
        (state.type === "all" || c.type === state.type)
    );
  }

  /* Neues Päckchen: neue und oft falsch beantwortete Wörter werden bevorzugt */
  function newPack() {
    state.pack = Review.pickWeighted(filteredCards(), state.size);
    return state.pack.length > 0;
  }

  function markChips(rowId, attr, value) {
    document.querySelectorAll(`#${rowId} .count-chip`).forEach((chip) => {
      chip.classList.toggle("selected", chip.dataset[attr] === String(value));
    });
  }

  /* ---------- Übersicht ---------- */
  function renderFilters() {
    const select = el("vocab-category");
    select.innerHTML = "";
    select.add(new Option("📚 Alle Kategorien", "__all__"));
    state.categories.forEach((c) => select.add(new Option(`${c.emoji} ${c.name}`, c.id)));
    if (![...select.options].some((o) => o.value === state.category)) state.category = "__all__";
    select.value = state.category;
    markChips("vocab-type-row", "type", state.type);
    markChips("vocab-size-row", "size", state.size);
  }

  function renderList() {
    const term = el("vocab-search").value.trim().toLowerCase();
    const matches = filteredCards()
      .filter((c) => !term || c.en.toLowerCase().includes(term) || c.de.toLowerCase().includes(term))
      .sort((a, b) => a.en.replace(/^to /, "").localeCompare(b.en.replace(/^to /, ""), "en"));

    el("vocab-count").textContent = `${matches.length} Einträge`;
    const list = el("vocab-list");
    list.innerHTML = "";
    if (!matches.length) {
      list.innerHTML = `<div class="empty-state">Nichts gefunden. Prüfe Suche, Kategorie und Art.</div>`;
    }
    matches.slice(0, state.shown).forEach((c) => {
      const row = document.createElement("div");
      row.className = "vocab-item";
      row.innerHTML = `<div class="vocab-text"><div class="en"></div><div class="de"></div></div>`;
      row.querySelector(".en").textContent = c.en;
      row.querySelector(".de").textContent = c.de;
      if (Speech.isSupported()) {
        const btn = document.createElement("button");
        btn.className = "speak-btn";
        btn.setAttribute("aria-label", `${c.en} vorlesen`);
        btn.textContent = "🔊";
        btn.addEventListener("click", () => Speech.speak(c.en));
        row.appendChild(btn);
      }
      list.appendChild(row);
    });
    el("btn-vocab-more").classList.toggle("hidden", matches.length <= state.shown);
  }

  function updateButtons() {
    const empty = filteredCards().length === 0;
    el("btn-vocab-learn").disabled = empty;
    el("btn-vocab-write").disabled = empty;
  }

  function refresh() {
    state.shown = PAGE_SIZE;
    updateButtons();
    renderList();
  }

  async function render() {
    const [cards, categories] = await Promise.all([DB.getAll("cards"), Categories.all()]);
    state.cards = cards;
    state.categories = categories;
    renderFilters();
    refresh();
  }

  /* ---------- Lernen (Karteikarten) ---------- */
  function renderFlash() {
    const card = state.pack[state.index];
    const last = state.index === state.pack.length - 1;
    el("flash-progress-text").textContent = `Wort ${state.index + 1} / ${state.pack.length}`;
    el("flash-progress-fill").style.width = `${((state.index + 1) / state.pack.length) * 100}%`;
    const cat = state.categories.find((c) => c.id === card.category);
    el("flash-category").textContent = cat ? `${cat.emoji} ${cat.name}` : card.category;
    el("flash-en").textContent = card.en;

    const hidden = state.hideGerman && !state.revealed;
    const de = el("flash-de");
    de.textContent = hidden ? "Antippen zum Aufdecken" : card.de;
    de.classList.toggle("covered", hidden);

    el("btn-flash-hide").textContent = state.hideGerman ? "Deutsch immer zeigen" : "Deutsch verdecken (selbst testen)";
    el("btn-flash-speak").classList.toggle("hidden", !Speech.isSupported());
    el("btn-flash-prev").disabled = state.index === 0;
    el("btn-flash-next").textContent = last ? "Fertig" : "Weiter →";
    el("btn-flash-write").classList.toggle("hidden", !last);
  }

  function startLearning() {
    if (!newPack()) return;
    state.index = 0;
    state.revealed = false;
    App.switchScreen("vocab-learn");
    renderFlash();
  }

  function step(delta) {
    state.index += delta;
    state.revealed = false;
    Speech.stop();
    renderFlash();
  }

  function startWriting() {
    Speech.stop();
    if (!state.pack.length) return;
    App.startVocabWriting(state.pack.map((c) => c.id));
  }

  /* ---------- Events ---------- */
  el("vocab-category").addEventListener("change", (e) => {
    state.category = e.target.value;
    refresh();
  });
  document.querySelectorAll("#vocab-type-row .count-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.type = chip.dataset.type;
      markChips("vocab-type-row", "type", state.type);
      refresh();
    });
  });
  document.querySelectorAll("#vocab-size-row .count-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.size = Number(chip.dataset.size);
      markChips("vocab-size-row", "size", state.size);
    });
  });

  el("btn-vocab-learn").addEventListener("click", startLearning);
  el("btn-vocab-write").addEventListener("click", () => {
    if (newPack()) startWriting();
  });

  el("vocab-search").addEventListener("input", () => {
    state.shown = PAGE_SIZE;
    renderList();
  });
  el("btn-vocab-more").addEventListener("click", () => {
    state.shown += PAGE_SIZE;
    renderList();
  });
  el("btn-vocab-add").addEventListener("click", () => {
    App.switchScreen("manage");
    setTimeout(() => el("form-add-card").scrollIntoView({ behavior: "smooth", block: "center" }), 300);
  });

  el("btn-flash-exit").addEventListener("click", () => {
    Speech.stop();
    App.switchScreen("vocab");
  });
  el("btn-flash-speak").addEventListener("click", () => Speech.speak(state.pack[state.index].en));
  el("flash-de").addEventListener("click", () => {
    if (!state.hideGerman) return;
    state.revealed = true;
    renderFlash();
  });
  el("btn-flash-hide").addEventListener("click", () => {
    state.hideGerman = !state.hideGerman;
    state.revealed = false;
    renderFlash();
  });
  el("btn-flash-prev").addEventListener("click", () => {
    if (state.index > 0) step(-1);
  });
  el("btn-flash-next").addEventListener("click", () => {
    if (state.index < state.pack.length - 1) step(1);
    else {
      Speech.stop();
      App.switchScreen("vocab");
    }
  });
  el("btn-flash-write").addEventListener("click", startWriting);

  return { render };
})();
