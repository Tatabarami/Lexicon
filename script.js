// Base de dados e estado da interface.
let concepts = [];
let deck = [];
let position = 0;
let revealed = false;
const $ = id => document.getElementById(id);
const collator = new Intl.Collator("pt-BR", { sensitivity: "base" });

// Normaliza texto para buscar sem distinguir maiúsculas ou acentos.
function normalize(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
function filteredConcepts() {
  const category = $("category").value;
  return concepts.filter(c => !category || c.category === category);
}
function renderDictionary() {
  const query = normalize($("search").value.trim());
  const terms = query.split(/\s+/).filter(Boolean);
  const matches = filteredConcepts().filter(c => {
    const text = normalize([c.term, c.definition, c.example, c.category].join(" "));
    return terms.every(term => text.includes(term));
  });
  $("count").textContent = matches.length === 1 ? "1 conceito" : matches.length + " conceitos";
  $("results").replaceChildren();
  for (const c of matches) {
    const article = document.createElement("article");
    article.className = "entry";
    const title = document.createElement("h2");
    title.textContent = c.term;
    const definition = document.createElement("p");
    definition.textContent = c.definition;
    article.append(title, definition);
    if (c.example) {
      const example = document.createElement("p");
      example.className = "example";
      example.textContent = c.example;
      article.append(example);
    }
    const tag = document.createElement("span");
    tag.className = "category";
    tag.textContent = c.category;
    article.append(tag);
    $("results").append(article);
  }
  if (!matches.length) {
    const empty = document.createElement("p");
    empty.textContent = "Nenhum conceito encontrado.";
    $("results").append(empty);
  }
}

// Fisher–Yates: embaralha os cartões sem repeti-los na mesma rodada.
function resetDeck(shuffle = false) {
  deck = [...filteredConcepts()];
  if (shuffle) {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }
  position = 0;
  revealed = false;
  renderCard();
}
function renderCard() {
  const c = deck[position];
  $("card").hidden = !c;
  $("empty-deck").hidden = !!c;
  $("progress").textContent = c ? `${position + 1} de ${deck.length}` : "0 cartões";
  $("previous").disabled = !c || position === 0;
  $("next").disabled = !c || position === deck.length - 1;
  $("shuffle").disabled = deck.length < 2;
  if (!c) return;
  $("face-label").textContent = revealed ? "DEFINIÇÃO" : "CONCEITO";
  $("card-text").textContent = revealed ? c.definition : c.term;
  $("card-example").textContent = revealed ? c.example : "";
  $("hint").textContent = revealed ? "Toque para voltar ao conceito" : "Toque para revelar";
  $("card").setAttribute("aria-label", revealed ? "Definição: " + c.definition + ". Virar cartão" : "Conceito: " + c.term + ". Revelar definição");
}
function move(delta) {
  const next = position + delta;
  if (next < 0 || next >= deck.length) return;
  position = next;
  revealed = false;
  renderCard();
}
function setMode(flash) {
  $("dictionary").hidden = flash;
  $("flashcards").hidden = !flash;
  $("dict-tab").setAttribute("aria-pressed", String(!flash));
  $("flash-tab").setAttribute("aria-pressed", String(flash));
}
function populateCategories() {
  const categories = [...new Set(concepts.map(c => c.category))].sort(collator.compare);
  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    $("category").append(option);
  }
}
function exportConcepts() {
  const blob = new Blob([JSON.stringify(concepts, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "concepts.json";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function init() {
  $("status").hidden = false;
  $("status").textContent = "Carregando conceitos…";
  $("export").disabled = true;
  try {
    const response = await fetch("./concepts.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Falha ao carregar o arquivo.");
    const data = await response.json();
    if (!Array.isArray(data) || data.some(c => !c || typeof c.term !== "string" || !c.term.trim() || typeof c.definition !== "string" || !c.definition.trim() || (c.example != null && typeof c.example !== "string") || (c.category != null && typeof c.category !== "string"))) {
      throw new Error("Formato de dados inválido.");
    }
    concepts = data.map(c => ({
      term: c.term, definition: c.definition, example: c.example || "",
      category: c.category?.trim() || "Geral"
    })).sort((a, b) => collator.compare(a.term, b.term));
    populateCategories();
    renderDictionary();
    resetDeck();
    $("status").hidden = true;
    $("export").disabled = false;
  } catch (error) {
    $("status").textContent = location.protocol === "file:"
      ? "Abra o projeto por um servidor local (veja o README) ou publique no GitHub Pages. O navegador pode bloquear a leitura do JSON ao abrir o HTML diretamente."
      : "Não foi possível carregar os conceitos. Verifique se concepts.json está presente e é um JSON válido.";
    console.error(error);
    renderDictionary();
    resetDeck();
  }
}
$("dict-tab").addEventListener("click", () => setMode(false));
$("flash-tab").addEventListener("click", () => setMode(true));
$("search").addEventListener("input", renderDictionary);
$("category").addEventListener("change", () => {
  renderDictionary();
  resetDeck();
});
$("card").addEventListener("click", () => {
  revealed = !revealed;
  renderCard();
});
$("previous").addEventListener("click", () => move(-1));
$("next").addEventListener("click", () => move(1));
$("shuffle").addEventListener("click", () => resetDeck(true));
$("export").addEventListener("click", exportConcepts);
init();
