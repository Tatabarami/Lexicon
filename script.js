/* Lexicon — prévia isolada 11.0-alpha.1.1; workspaces autônomos. */
(function () {
"use strict";

// Preview isolation: no production storage even if legacy code is reached.
const localStorage = Object.freeze({getItem:()=>null,setItem:()=>{throw Error("Modo de prévia sem persistência.");}});
const KEY = "lexicon-preview-no-storage";
let registry=null,workspaceId="",taxonomy=null,domainScope="",allPublicConcepts=[];
const DAY = 86400000;
const L = window.LexiconLearning;
const C = window.LexiconComparisons;
const $ = id => document.getElementById(id);
const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const norm = value => String(value == null ? "" : value)
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = value => norm(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "conceito";
const collator = new Intl.Collator("pt-BR", {sensitivity: "base"});

let cloud = null;
let graph = null;
let ownerMode=false;
let lastLocalWrite = null;
let localReadIssue = false;
let base = [];
let archiveBase = [];
let archived = [];
let activeIds = new Set();
let concepts = [];
let conceptById = new Map();
let searchIndex = new Map();
let queue = [];
let position = 0;
let revealed = false;
let mode = "dictionary";
let activeLetter = "";
let matrixCell = [4, 1];
let local = {
  overrides: [],
  progress: Object.create(null),
  selected: [],
  confidence: Object.create(null),
  importance: Object.create(null),
  interest: Object.create(null),
  learning:L.blank()
};

function note(message) {
  let notice = $("notice");
  if (!notice) {
    notice = document.createElement("p");
    notice.id = "notice";
    notice.setAttribute("role", "status");
    (document.querySelector("main") || document.body).prepend(notice);
  }
  notice.textContent = message;
  notice.hidden = !message;
}

function reportError(error) {
  console.error("[Lexicon]", error);
  note("Lexicon: " + (error && error.message ? error.message : String(error)));
}

// Read each part independently so a damaged rating does not discard
// selections, definitions or review history.
function readLocal() {
  let value;
  try {
    lastLocalWrite = localStorage.getItem(KEY);
    value = JSON.parse(lastLocalWrite || "null");
  } catch (error) {
    localReadIssue = true;
    console.warn("[Lexicon] Armazenamento indisponível.", error);
    note("Não foi possível ler os dados locais. Seus arquivos exportados continuam válidos.");
    return;
  }
  if (!value || typeof value !== "object") return;
  const validators = {
    overrides: validate,
    progress: validateProgress,
    selected: validateSelection,
    confidence: validateConfidence,
    importance: validateConfidence,
    interest: validateConfidence,
    learning:L.validate
  };
  const rejected = [];
  Object.keys(validators).forEach(key => {
    if (!owns(value, key)) return;
    try {
      local[key] = validators[key](value[key]);
    } catch (error) {
      rejected.push(key);
      console.warn("[Lexicon] Dados locais inválidos:", key, error);
    }
  });
  if (rejected.length) {
    localReadIssue = true;
    note("Alguns dados locais não puderam ser restaurados. Verifique seu backup antes de alterar os conceitos.");
  }
}

function persist() {
  if(!ownerMode)return false;
  try {
    const next = JSON.stringify(local);
    if (localReadIssue || localStorage.getItem(KEY) !== lastLocalWrite) {
      // Keep unsaved edits separately rather than overwriting another tab or damaged data.
      const key = "lexicon-tab-recovery-v1";
      const old = JSON.parse(localStorage.getItem(key) || "[]");
      old.unshift({savedAt:new Date().toISOString(), reason:"Alterações locais não sobrescritas", state:cloudState()});
      localStorage.setItem(key,JSON.stringify(old.slice(0,3)));
      note("Dados locais divergentes ou inválidos. As novas alterações foram guardadas separadamente. Exporte um backup e recarregue antes de continuar.");
      if (cloud && cloud.pause) cloud.pause();
      return false;
    }
    localStorage.setItem(KEY, next);
    lastLocalWrite = next;
    if (cloud) cloud.changed();
    return true;
  } catch (error) {
    console.warn("[Lexicon] Falha ao salvar.", error);
    note("O armazenamento local falhou. Exporte um backup antes de sair.");
    return false;
  }
}
function validate(array) {
  if(!Array.isArray(array)) throw Error("Esperava uma lista de conceitos.");
  const ids=new Set();
  return array.map(c=>{
    if(!c || typeof c.term!=="string" || !c.term.trim() || typeof c.definition!=="string") throw Error("Todo conceito precisa de termo e de um campo de definição (que pode ficar vazio).");
    const id=typeof c.id==="string" && /^[a-z0-9-]+$/.test(c.id) ? c.id : slug(c.term);
    if(ids.has(id)) throw Error("ID duplicado: "+id);
    ids.add(id);
    return {id,term:c.term.trim(),definition:c.definition.trim(),deepDefinition:typeof c.deepDefinition==="string"?c.deepDefinition.trim():"",referenceDefinition:typeof c.referenceDefinition==="string"?c.referenceDefinition.trim():"",deepSource:safeSource(c.deepSource),referenceSource:safeSource(c.referenceSource),example:typeof c.example==="string"?c.example:"",category:typeof c.category==="string"&&c.category.trim()?c.category.trim():"Geral",related:Array.isArray(c.related)?[...new Set(c.related.filter(x=>typeof x==="string"&&x!==id))]:[],...(c.reactivated===true?{reactivated:true}:{}),...(c.contentVersion===7?{contentVersion:7}:{})};
  });
}
function safeSource(value){
  if(typeof value!=="string"||!value.trim())return "";
  try{const url=new URL(value);return ["https:","http:"].includes(url.protocol)?url.href:"";}catch{return "";}
}
function validateSelection(value){
  if(!Array.isArray(value))throw Error("Seleção inválida.");
  return [...new Set(value.filter(id=>typeof id==="string"&&/^[a-z0-9-]+$/.test(id)))];
}
const CONFIDENCE_LABELS=["Não avaliado","Desconheço","Reconheço","Compreendo parcialmente","Consigo explicar","Domino o conceito"];
function validateConfidence(value){
  if(!value || typeof value!=="object" || Array.isArray(value))throw Error("Confiança inválida.");
  const out=Object.create(null);
  for(const [id,level] of Object.entries(value))if(/^[a-z0-9-]+$/.test(id)&&Number.isInteger(level)&&level>=1&&level<=5)out[id]=level;
  return out;
}
function confidenceFor(id){return owns(local.confidence,id)?local.confidence[id]:0;}
function setConfidence(id,level){
  if(!ownerMode)return;
  if(!conceptById.has(id)||!Number.isInteger(level)||level<0||level>5)return;
  const previous=confidenceFor(id);if(previous===level)return;
  if(level===0)delete local.confidence[id];else local.confidence[id]=level;
  L.recordRating(local.learning,id,"confidence",level,previous);
  persist();
}
function confidenceControl(c,onChange){
  const wrap=el("div",undefined,"confidence");
  const label=el("span",undefined,"confidence-label");
  label.setAttribute("aria-live","polite");
  const group=el("div",undefined,"confidence-buttons");
  group.setAttribute("role","group");
  group.setAttribute("aria-label","Confiança em "+c.term);
  const options=[];
  function refresh(){
    const level=confidenceFor(c.id);
    label.textContent=level?"Confiança: "+level+" · "+CONFIDENCE_LABELS[level]:"Confiança: não avaliado";
    options.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===level)));
  }
  for(let level=0;level<=5;level++){
    const b=el("button",level===0?"—":String(level),"confidence-button");
    b.type="button";b.dataset.level=String(level);b.title=CONFIDENCE_LABELS[level];b.setAttribute("aria-label",level===0?"Remover avaliação":level+" — "+CONFIDENCE_LABELS[level]);
    b.addEventListener("click",()=>{setConfidence(c.id,level);refresh();if(onChange)onChange();});
    options.push(b);group.append(b);
  }
  wrap.append(label,group);refresh();return wrap;
}
const IMPORTANCE_LABELS=["Não classificado","Curioso","Útil","Importante","Necessário","Prioridade"];
function importanceFor(id){return owns(local.importance,id)?local.importance[id]:0;}
function setImportance(id,level){
  if(!ownerMode)return;
  if(!conceptById.has(id)||!Number.isInteger(level)||level<0||level>5)return;
  const previous=importanceFor(id);if(previous===level)return;
  if(level===0)delete local.importance[id];else local.importance[id]=level;
  L.recordRating(local.learning,id,"importance",level,previous);
  persist();
}
function needFor(id){const i=importanceFor(id),c=confidenceFor(id);return i&&c?i*(6-c):null;}
function importanceControl(c,onChange){
  const row=el("label",undefined,"importance-control");
  const select=el("select");select.setAttribute("aria-label","Importância de "+c.term);
  select.append(...[0,5,4,3,2,1].map(i=>new Option(IMPORTANCE_LABELS[i],String(i))));
  select.value=String(importanceFor(c.id));
  select.addEventListener("change",()=>{setImportance(c.id,Number(select.value));if(onChange)onChange();});
  row.append(el("span","Importância"),select);return row;
}
const INTEREST_LABELS=["Não avaliado","Muito baixo","Baixo","Moderado","Alto","Muito alto"];
function interestFor(id){return owns(local.interest,id)?local.interest[id]:0;}
function interestControl(c,onChange){
  const row=el("label",undefined,"importance-control interest-control");
  const select=el("select");
  select.setAttribute("aria-label","Interesse pessoal em "+c.term);
  select.append(...[0,1,2,3,4,5].map(i=>new Option(i===0?INTEREST_LABELS[i]:i+" · "+INTEREST_LABELS[i],String(i))));
  select.value=String(interestFor(c.id));
  select.addEventListener("change",()=>{
    if(!ownerMode)return;
    const value=Number(select.value);
    if(!conceptById.has(c.id)||!Number.isInteger(value)||value<0||value>5)return;
    const previous=interestFor(c.id);if(previous===value)return;
    if(value===0)delete local.interest[c.id];else local.interest[c.id]=value;
    L.recordRating(local.learning,c.id,"interest",value,previous);
    persist();
    if(onChange)onChange();
  });
  row.append(el("span","Interesse pessoal"),select);
  return row;
}
function sourceLine(url){
  if(!url)return null;
  const p=el("small",undefined,"definition-source");
  const a=el("a","Consultar fonte");a.href=url;a.target="_blank";a.rel="noopener noreferrer";p.append(a);return p;
}
// Hide the redundant generated relation list without mutating stored definitions.
function readableDefinition(text){
  return String(text||"").replace(/^[ \t]*Relações:[^\r\n]*(?:\r?\n|$)/gmi,"").trim();
}
function definitionLayers(c,showPending=false){
  if(!showPending&&!c.deepDefinition&&!c.referenceDefinition&&!c.deepSource&&!c.referenceSource)return null;
  const level2=el("details",undefined,"definition-layer");
  level2.append(el("summary","Aprofundar explicação"),el("p",readableDefinition(c.deepDefinition)||"Explicação aprofundada ainda não cadastrada."));
  const source2=sourceLine(c.deepSource);if(source2)level2.append(source2);
  if(showPending||c.referenceDefinition||c.referenceSource){
    const level3=el("details",undefined,"definition-layer");
    level3.append(el("summary","Desdobrar referência pormenorizada"),el("p",readableDefinition(c.referenceDefinition)||(c.referenceSource?"Consulte a referência original.":"Explicação pormenorizada ainda não cadastrada."),"reference-copy"));
    const source3=sourceLine(c.referenceSource);if(source3)level3.append(source3);
    level2.append(level3);
  }
  return level2;
}
function validateProgress(value){
  if(!value || typeof value!=="object" || Array.isArray(value))throw Error("Progresso inválido.");
  const out=Object.create(null);
  for(const [id,p] of Object.entries(value)) if(/^[a-z0-9-]+$/.test(id)&&p&&Number.isFinite(p.due)&&p.due>=0&&Number.isFinite(p.interval)&&p.interval>=0&&p.interval<=365)out[id]={due:p.due,interval:p.interval};
  return out;
}
function updateCategories(){
  for(const id of ["category","study-category","matrix-category"]){
    const select=$(id), current=select.value;
    const list=id==="category"&&$("archive-view").checked?archived:concepts;
    select.replaceChildren(new Option("Todas",""), ...[...new Set(list.map(c=>c.category))].sort(collator.compare).map(c=>new Option(c,c)));
    select.value=[...select.options].some(o=>o.value===current)?current:"";
  }
}
function withPublicDefaults(personal,published){
  if(!published||personal.contentVersion===7)return personal;
  const result={...personal};
  for(const key of ["definition","deepDefinition","referenceDefinition","deepSource","referenceSource"]){
    if(!result[key]&&published[key])result[key]=published[key];
  }
  result.related=[...new Set([...(personal.related||[]),...(published.related||[])])];
  return result;
}
// This preview builds the registry from public data only. No live migration.
function mergeConcepts() {
  if(!registry)registry=window.LexiconWorkspaces.create(base,window.LexiconTaxonomySeed);
  if(workspaceId)loadWorkspaceConcepts();
}
function loadWorkspaceConcepts(){
  taxonomy=registry.taxonomy(workspaceId);
  allPublicConcepts=registry.listConcepts(workspaceId).sort((a,b)=>collator.compare(a.term,b.term));
  archived=[];
  conceptById=new Map(allPublicConcepts.map(c=>[c.id,c]));
  searchIndex=new Map(allPublicConcepts.map(c=>[
    c.id,norm([c.term,c.definition,c.deepDefinition,c.referenceDefinition,c.example,c.category,
      ...c.related.map(id=>conceptById.get(id)?.term||"")].join(" "))
  ]));
  applyDomainScope();refreshDomainControls();
}
const previewModes=["dictionary","flashcards","graph","compare","representations","matrix","evolution","manage"];
function showWorkspaceHome(){
  workspaceId="";taxonomy=null;domainScope="";allPublicConcepts=[];concepts=[];activeIds=new Set();conceptById=new Map();searchIndex=new Map();queue=[];revealed=false;position=0;mode="dictionary";
  $("workspace-home").hidden=false;$("workspace-context").hidden=true;$("domain-panel").hidden=true;$("navigation").hidden=true;
  for(const id of previewModes)$(id).hidden=true;
  renderWorkspaceHome();
}
function renderWorkspaceHome(){
  const root=$("workspace-list"),archive=$("workspace-archived");
  root.replaceChildren();archive.replaceChildren();
  for(const w of registry.list()){
    if(w.archived){
      const row=el("div",undefined,"between");
      row.append(el("span",w.name+" · "+w.count+" conceitos arquivados"),button("Reativar",()=>{registry.archiveWorkspace(w.id,false);renderWorkspaceHome();},"secondary"));
      archive.append(row);continue;
    }
    const tile=button("",()=>openWorkspace(w.id),"workspace-tile");
    tile.append(el("strong",w.name),el("span",w.count+" conceitos","muted"));
    root.append(tile);
  }
  if(!root.children.length)root.append(el("p","Crie um workspace para começar.","muted"));
}
function openWorkspace(id){
  if(!registry.active(id))return;
  workspaceId=id;domainScope="";activeLetter="";comparePair=[];representationFocus="";queue=[];position=0;revealed=false;
  $("workspace-home").hidden=true;$("workspace-context").hidden=false;$("domain-panel").hidden=false;$("navigation").hidden=false;
  $("workspace-current-name").textContent=registry.name(id);$("workspace-rename-name").value=registry.name(id);$("workspace-status").textContent="";
  for(const field of ["search","category","study-category","representation-search","representation-concept","compare-a","compare-b","domain-edit-target","domain-name","workspace-concept-term","workspace-concept-definition","recall-answer"])$(field).value="";
  $("study-format").value="definition";$("graph-filter").value="all";$("compare-mode").value="guided";$("compare-kind").value="";
  $("representation-heading-title").textContent=id==="python"?"Representações em código-fonte":"Representações";
  $("python-token-legend").hidden=id!=="python";
  loadWorkspaceConcepts();selectMode("dictionary");
}
function bindWorkspaces(){
  on("workspace-create","click",()=>{
    try{const id=registry.addWorkspace($("workspace-name").value);$("workspace-name").value="";$("workspace-home-status").textContent="";openWorkspace(id);}
    catch(e){$("workspace-home-status").textContent=e.message;}
  });
  on("workspace-back","click",showWorkspaceHome);
  on("workspace-rename","click",()=>{
    try{registry.renameWorkspace(workspaceId,$("workspace-rename-name").value);$("workspace-current-name").textContent=registry.name(workspaceId);$("workspace-status").textContent="Nome alterado apenas nesta sessão.";}
    catch(e){$("workspace-status").textContent=e.message;}
  });
  on("workspace-archive","click",()=>{registry.archiveWorkspace(workspaceId,true);showWorkspaceHome();});
  on("workspace-concept-add","click",()=>{
    try{
      const id=registry.addConcept(workspaceId,$("workspace-concept-term").value,$("workspace-concept-definition").value,$("workspace-concept-domain").value);
      $("workspace-concept-term").value="";$("workspace-concept-definition").value="";
      loadWorkspaceConcepts();showConcept(id);
      $("workspace-status").textContent="Conceito de teste adicionado somente neste workspace e nesta sessão.";
    }catch(e){$("workspace-status").textContent=e.message;}
  });
}
// Scope is a view of the same concept records, not a copy or new identity.
function applyDomainScope(){
  if(domainScope&&!taxonomy.active(domainScope))domainScope="";
  concepts=allPublicConcepts.filter(c=>taxonomy.matches(c.id,domainScope));
  activeIds=new Set(concepts.map(c=>c.id));updateCategories();
  $("domain-count").textContent=concepts.length+" conceitos disponíveis nesta seleção"+(concepts.length?"":" · domínio ainda sem acervo");
}
function fillDomainSelect(id,rows,emptyLabel){
  const field=$(id),previous=field.value;
  const opts=rows.map(d=>new Option("— ".repeat(d.depth)+d.name+(d.active?"":" (arquivado)"),d.id));
  field.replaceChildren(...(emptyLabel?[new Option(emptyLabel,"")]:[]),...opts);
  field.value=[...field.options].some(o=>o.value===previous)?previous:(field.options[0]?.value||"");
}
function refreshDomainControls(){
  const rows=taxonomy.list(),allRows=taxonomy.list(true);
  fillDomainSelect("domain-scope",rows,"Todos os domínios");
  $("domain-scope").value=domainScope;
  fillDomainSelect("domain-edit-target",allRows,"Selecione um domínio");
  fillDomainSelect("domain-parent",rows,"Nível principal");
  fillDomainSelect("domain-link-target",rows,null);
  fillDomainSelect("workspace-concept-domain",rows,"Sem domínio específico");
  const field=$("domain-link-concept"),prev=field.value;
  field.replaceChildren(...allPublicConcepts.map(c=>new Option(c.term+" · "+c.id,c.id)));
  field.value=allPublicConcepts.some(c=>c.id===prev)?prev:allPublicConcepts[0]?.id||"";
  renderAssociations();
}
function renderAssociations(){
  const direct=taxonomy.direct($("domain-link-concept").value);
  $("domain-associations").textContent="Vínculos diretos: "+(direct.length?direct.map(id=>taxonomy.name(id)+(taxonomy.active(id)?"":" (arquivado)")).join(" · "):"nenhum");
}
function redrawCurrent(){
  activeLetter="";
  selectMode(mode);
}
function switchToAllIfOutside(ids){
  // Expand category scope only; never expand workspace scope.
  if(!workspaceId||ids.some(id=>!registry.owns(workspaceId,id)))return false;
  if(ids.some(id=>!activeIds.has(id))){
    domainScope="";applyDomainScope();refreshDomainControls();
  }
  return true;
}
function changeTaxonomy(fn,success){
  try{fn();applyDomainScope();refreshDomainControls();redrawCurrent();$("domain-result").textContent=success+" (somente nesta sessão).";}
  catch(error){$("domain-result").textContent=error.message;}
}
function bindTaxonomy(){
  on("domain-scope","change",()=>{domainScope=$("domain-scope").value;applyDomainScope();redrawCurrent();});
  on("domain-edit-target","change",()=>{
    const id=$("domain-edit-target").value,d=taxonomy.list(true).find(x=>x.id===id);
    $("domain-name").value=d?.name||"";$("domain-parent").value=d?.parentId||"";
  });
  const target=()=>$("domain-edit-target").value;
  const parent=()=>$("domain-parent").value||null;
  on("domain-add","click",()=>changeTaxonomy(()=>{const id=taxonomy.add($("domain-name").value,parent());$("domain-name").value="";domainScope=id;},"Domínio criado"));
  on("domain-rename","click",()=>changeTaxonomy(()=>taxonomy.rename(target(),$("domain-name").value),"Domínio renomeado"));
  on("domain-move","click",()=>changeTaxonomy(()=>taxonomy.move(target(),parent()),"Domínio movido"));
  on("domain-archive","click",()=>changeTaxonomy(()=>{const d=taxonomy.list(true).find(x=>x.id===target());if(!d)throw Error("Selecione um domínio.");taxonomy.archive(d.id,!d.archived);},"Estado de arquivamento alterado"));
  on("domain-link-concept","change",renderAssociations);
  on("domain-link","click",()=>changeTaxonomy(()=>taxonomy.associate($("domain-link-concept").value,$("domain-link-target").value),"Vínculo adicionado"));
  on("domain-unlink","click",()=>changeTaxonomy(()=>taxonomy.dissociate($("domain-link-concept").value,$("domain-link-target").value),"Vínculo removido"));
}
function reactivate(c){
  if(!ownerMode)return;
  if(activeIds.has(c.id))return;
  local.overrides=local.overrides.filter(x=>x.id!==c.id).concat({...c,reactivated:true});
  mergeConcepts();
  if(persist())note(c.term+" foi reativado. Classifique a importância para estudar o conceito.");
  renderDictionary();
}
function el(tag,text,cls){
  const node=document.createElement(tag); if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;
}
function button(text,action,cls="textbutton"){
  const b=el("button",text,cls);b.type="button";b.addEventListener("click",action);return b;
}
function selectMode(next) {
  if(!workspaceId)return;
  if(!ownerMode&&next!=="dictionary"&&next!=="flashcards"&&next!=="graph"&&next!=="compare"&&next!=="representations")return;
  mode=next;
  for(const id of ["dictionary","flashcards","graph","compare","representations","matrix","evolution","manage"])$(id).hidden=id!==next;
  document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===next)));
  if(next==="dictionary")renderDictionary();
  if(next==="flashcards")resetQueue();
  if(next==="matrix")renderMatrix();
  if(next==="compare")renderCompare();
  if(next==="representations")renderRepresentations();
  if(next==="evolution")renderEvolution();
  if(next==="graph"){if(graph)graph.render();else note("Não foi possível carregar a rede de conhecimento. Confira graph.js.");}
}
function showGraph(id){if(!graph||!switchToAllIfOutside([id]))return;graph.focus(id);selectMode("graph");}
function initialLetter(c){return Array.from(norm(c.term.trim()).toUpperCase())[0]||"#";}
function showConcept(id) {
  const target=conceptById.get(id);if(!target)return;
  if(!switchToAllIfOutside([id]))return;
  activeLetter=initialLetter(target);
  $("archive-view").checked=!activeIds.has(id);updateCategories();$("category").value="";$("search").value="";$("selected-only").checked=false;$("confidence-filter").value="";$("importance-filter").value="";$("interest-filter").value="";
  selectMode("dictionary");
  const entry=document.getElementById("entry-"+id);
  if(entry){entry.scrollIntoView({block:"start"});entry.focus({preventScroll:true});}
}
function dictionaryMatches() {
  const terms = norm($("search").value.trim()).split(/\s+/).filter(Boolean);
  const category = $("category").value;
  const confidence = $("confidence-filter").value;
  const importance = $("importance-filter").value;
  const interest = $("interest-filter").value;
  const selectedOnly = $("selected-only").checked;
  const collection = $("archive-view").checked ? archived : concepts;
  return collection.filter(c =>
    (!category || c.category === category) &&
    (!selectedOnly || importanceFor(c.id)>0) &&
    (confidence === "" || confidenceFor(c.id) === Number(confidence)) &&
    (importance === "" || importanceFor(c.id) === Number(importance)) &&
    (interest === "" || interestFor(c.id) === Number(interest)) &&
    terms.every(term => searchIndex.get(c.id).includes(term))
  );
}
function updateSelectionCount(){
  const count=concepts.filter(c=>importanceFor(c.id)>0).length;
  $("selected-count").textContent=count+" conceito"+(count===1?"":"s")+" ativo"+(count===1?"":"s")+" nos flashcards";
  $("archive-count").textContent=archived.length+" no acervo anterior";
  $("archive-note").hidden=!$("archive-view").checked;
  stats();
}
function renderDictionary(focusLetter=false){
  const available=dictionaryMatches();
  const groups=new Map();
  for(const c of available){const letter=initialLetter(c);groups.set(letter,(groups.get(letter)||0)+1);}
  if(activeLetter&&!groups.has(activeLetter))activeLetter="";
  const searching=!!$("search").value.trim();
  const matches=activeLetter?available.filter(c=>initialLetter(c)===activeLetter):searching?available:[];
  updateSelectionCount();
  $("clear").hidden=!searching;
  const alphabet=$("alphabet-index");
  let selectedButton=null;
  const letters=[...groups.keys()].sort(collator.compare).map(letter=>{
    const b=button(letter,()=>{
      activeLetter=activeLetter===letter?"":letter;
      renderDictionary(letter);
    },"alphabet-letter");
    b.setAttribute("aria-pressed",String(activeLetter===letter));
    b.setAttribute("aria-label",letter+" — "+groups.get(letter)+" conceitos");
    b.setAttribute("title",groups.get(letter)+" conceitos");
    if(letter===focusLetter)selectedButton=b;
    return b;
  });
  alphabet.replaceChildren(...letters);
  if(selectedButton)selectedButton.focus({preventScroll:true});
  $("count").textContent=activeLetter?activeLetter+" · "+matches.length+(matches.length===1?" conceito":" conceitos"):searching?matches.length+(matches.length===1?" conceito encontrado":" conceitos encontrados"):available.length+(available.length===1?" conceito disponível":" conceitos disponíveis");
  const result = document.createDocumentFragment();
  for(const c of matches){
    const article=el("article",undefined,"entry");article.id="entry-"+c.id;article.tabIndex=-1;
    const head=el("div",undefined,"entry-header");
    const title=el("h2",c.term);
    const actions=el("div",undefined,"entry-actions");
    if(ownerMode&&!activeIds.has(c.id))actions.append(button("Reativar",()=>reactivate(c)));
    if(ownerMode)actions.append(button("Editar",()=>openEditor(c)));
    if(window.LexiconRepresentations?.get(c.id)&&activeIds.has(c.id))actions.append(button("Ver código",()=>openRepresentation(c.id)));
    head.append(title,actions);
    article.append(head,el("p",readableDefinition(c.definition)||"Definição pendente",c.definition?"":"pending"));
    const layers=definitionLayers(c);if(layers)article.append(layers);
    if(c.example)article.append(el("p",c.example,"example"));
    article.append(el("span",c.category,"category"));
    if(ownerMode){
    article.append(importanceControl(c,()=>{updateSelectionCount();if($("importance-filter").value!==""||$("selected-only").checked){renderDictionary();$("importance-filter").focus();}}));
    article.append(interestControl(c,()=>{if($("interest-filter").value!==""){renderDictionary();$("interest-filter").focus();}}));
    article.append(personalNote(c));
    article.append(confidenceControl(c,()=>{if($("confidence-filter").value!==""){renderDictionary();$("confidence-filter").focus();}}));
    }
    const related=c.related.map(id=>conceptById.get(id)).filter(Boolean);
    if(related.length){
      const row=el("div",undefined,"related");row.append(el("span","Conceitos relacionados:","muted"));
      for(const item of related)row.append(button(item.term,()=>showConcept(item.id)));
      if(graph&&activeIds.has(c.id))row.append(button("Ver na rede",()=>showGraph(c.id),"graph-link"));
      article.append(row);
    }
    result.appendChild(article);
  }
  if(!matches.length)result.appendChild(el("p",available.length&&!searching&&!activeLetter?"Selecione uma letra ou busque um conceito.":"Nenhum conceito encontrado.","muted"));
  $("results").replaceChildren(result);
}
// Private learning records are separate from the public vocabulary.
function personalNote(c){
  const root=el("details",undefined,"personal-note");
  root.append(el("summary","Minha compreensão"));
  const field=el("textarea");field.rows=4;field.maxLength=4000;field.value=L.latest(local.learning,c.id);field.setAttribute("aria-label","Minha compreensão de "+c.term);
  const status=el("p",undefined,"muted");status.setAttribute("role","status");
  const history=el("details",undefined,"note-history");
  function showHistory(){
    const rows=[...(local.learning.notes[c.id]||[])].sort((a,b)=>b.at-a.at);
    history.replaceChildren(el("summary","Histórico de formulações ("+rows.length+")"));
    for(const r of rows){const record=el("div",undefined,"note-version");record.append(el("small",new Date(r.at).toLocaleString("pt-BR"),"muted"),el("p",r.text||"(Formulação removida)"));history.append(record);}
    history.hidden=!rows.length;
  }
  const save=button("Registrar compreensão",()=>{
    if(!ownerMode)return;
    const value=field.value.trim();if(value.length>4000){status.textContent="Limite de 4.000 caracteres.";return;}
    if(value===L.latest(local.learning,c.id)){status.textContent="Nenhuma alteração para registrar.";return;}
    if(L.addNote(local.learning,c.id,value)){const ok=persist();status.textContent=ok?"Formulação salva.":"Não foi possível confirmar o salvamento. Exporte um backup.";showHistory();}
  },"secondary");
  root.append(field,save,status,history);showHistory();return root;
}
// Public, immutable example corpus. No change to private storage or sync.
let representationFocus="";
const tokenLabels={keyword:"Palavra-chave",name:"Nome / identificador",number:"Literal numérico",string:"Literal de string ou bytes",operator:"Operador simbólico ou atribuição",delimiter:"Delimitador",comment:"Comentário",plain:""};
function openRepresentation(id){
  if(!switchToAllIfOutside([id]))return;
  representationFocus=id;
  $("representation-search").value="";
  $("representation-concept").value="";
  selectMode("representations");
}
function renderRepresentations(){
  const data=window.LexiconRepresentations,root=$("representation-result"),field=$("representation-concept");
  if(!data){root.replaceChildren(el("p","Não foi possível carregar representations.js. Confira os arquivos da atualização.","muted"));return;}
  const q=norm($("representation-search").value.trim());
  const list=concepts.filter(c=>!q||norm(c.term+" "+c.id+" "+c.category).includes(q));
  const selected=field.value||representationFocus;
  field.replaceChildren(...list.map(c=>new Option(c.term+(data.get(c.id)?"":" (sem exemplos)"),c.id)));
  const id=list.some(c=>c.id===selected)?selected:list.find(c=>c.id==="parameter")?.id||list[0]?.id||"";
  field.value=id;field.disabled=!id;representationFocus=id;
  const covered=concepts.filter(c=>data.get(c.id)).length;
  $("representation-count").textContent=covered+" conceitos ativos com exemplos · "+list.length+" nesta seleção";
  root.replaceChildren();
  const c=conceptById.get(id);if(!c){root.append(el("p","Nenhum conceito encontrado.","muted"));return;}
  const items=data.get(id);
  const head=el("div",undefined,"representation-heading");
  head.append(el("h3",c.term),button("Abrir verbete",()=>showConcept(id)));root.append(head);
  if(!items){root.append(el("p","Este conceito ainda não tem representações curadas.","muted"));return;}
  root.append(el("p",readableDefinition(c.definition)||"Definição pendente."));
  for(const [index,item] of items.entries()){
    const article=el("article",undefined,"representation-example");
    article.append(el("h4","Situação "+(index+1)+" · "+item.title));
    const pre=el("pre",undefined,"representation-code");pre.tabIndex=0;pre.setAttribute("aria-label","Código Python: "+item.title);
    const code=el("code");
    for(const [kind,value] of item.tokens){
      const span=el("span",value,"tok-"+kind);
      if(tokenLabels[kind])span.title=tokenLabels[kind];
      code.append(span);
    }
    pre.append(code);article.append(pre);
    const copy=button("Copiar código",async()=>{
      try{await navigator.clipboard.writeText(item.tokens.map(t=>t[1]).join(""));copy.textContent="Copiado";}
      catch(_){copy.textContent="Selecione e copie o código";}
    });article.append(copy);root.append(article);
  }
  const source=sourceLine(c.referenceSource||c.deepSource);
  if(source)root.append(source);
}
function curatedPairs(){return C.all.filter(r=>registry.owns(workspaceId,r.a)&&registry.owns(workspaceId,r.b)&&activeIds.has(r.a)&&activeIds.has(r.b));}
function openComparison(a,b){
  if(!switchToAllIfOutside([a,b])||a===b)return;
  registry.assertPair(workspaceId,a,b);
  comparePair=[a,b];
  $("compare-a").value="";$("compare-b").value="";
  $("compare-mode").value=C.find(a,b)?"guided":"free";
  $("compare-kind").value="";
  selectMode("compare");
}
let comparePair=[];
function comparisonSources(r){
  const p=el("div",undefined,"comparison-sources");
  p.append(el("span","Documentação oficial do Python · ","muted"),sourceLine(r.source));
  if(r.extraSource)p.append(sourceLine(r.extraSource));
  return p;
}
function renderCompare(){
  const a=$("compare-a"),b=$("compare-b"),result=$("compare-result"),suggestions=$("compare-suggestions"),catalog=$("compare-catalog");
  const guided=$("compare-mode").value!=="free",kind=$("compare-kind").value;
  $("compare-kind-wrap").hidden=!guided;
  let x=a.value||comparePair[0]||"parameter",y=b.value||comparePair[1]||"function-argument";
  a.replaceChildren(...concepts.map(c=>new Option(c.term,c.id)));
  if(!activeIds.has(x))x=concepts[0]?.id||"";
  const rows=curatedPairs().filter(r=>!guided||!kind||r.kind===kind);
  const matches=rows.filter(r=>r.a===x||r.b===x);
  const options=guided?matches.map(r=>conceptById.get(C.other(r,x))):concepts.filter(c=>c.id!==x);
  b.replaceChildren(...options.map(c=>new Option(c.term,c.id)));
  if(!options.some(c=>c.id===y))y=options[0]?.id||"";
  if(!options.length)b.replaceChildren(new Option("Sem comparação disponível",""));
  a.value=x;b.value=y;b.disabled=!options.length;comparePair=[x,y];
  result.replaceChildren();suggestions.replaceChildren();catalog.replaceChildren();
  $("compare-count").textContent="Acervo de comparações ("+rows.length+")";
  for(const r of rows){
    const item=el("div",undefined,"comparison-catalog-row");
    item.append(button(C.title(r,conceptById),()=>openComparison(r.a,r.b)),el("small",C.kinds[r.kind]+" · "+r.dimension,"muted"));
    catalog.append(item);
  }
  if(!rows.length)catalog.append(el("p","Nenhum par nesta seleção.","muted"));
  if(guided){
    if(matches.length){
      suggestions.append(el("p","Comparações sugeridas","muted"));
      const group=el("div",undefined,"comparison-suggestions");
      for(const r of matches){
        const other=C.other(r,x),link=button(conceptById.get(other).term+" · "+C.kinds[r.kind],()=>{b.value=other;renderCompare();},"comparison-chip");
        link.setAttribute("aria-pressed",String(other===y));group.append(link);
      }
      suggestions.append(group);
    }else{
      suggestions.append(el("p","Nenhuma comparação curada para este conceito e tipo. Escolha outro conceito, altere o tipo ou use a comparação livre.","muted"),button("Comparar livremente",()=>{$("compare-mode").value="free";renderCompare();}));
    }
  }
  const first=conceptById.get(x),second=conceptById.get(y);if(!first||!second||x===y)return;
  const r=C.find(x,y);
  if(r){
    const heading=el("div",undefined,"comparison-heading");
    heading.append(el("small",C.kinds[r.kind],"comparison-kind"),el("h3",r.dimension));
    result.append(heading);
  }
  const row=el("div",undefined,"comparison-grid");
  for(const c of [first,second]){
    const box=el("article",undefined,"comparison-item");
    box.append(el("h2",c.term),el("p",r?(c.id===r.a?r.aText:r.bText):readableDefinition(c.definition)||"Definição pendente."));
    if(r){const def=el("details",undefined,"definition-layer");def.append(el("summary","Consultar definição do verbete"),el("p",readableDefinition(c.definition)||"Definição pendente."));const layers=definitionLayers(c);if(layers)def.append(layers);box.append(def);}
    else{const layers=definitionLayers(c);if(layers)box.append(layers);if(c.example)box.append(el("p",c.example,"example"));}
    box.append(button("Abrir verbete",()=>showConcept(c.id)));
    row.append(box);
  }
  result.append(row);
  const panel=el("div",undefined,"comparison-distinction");
  if(r){
    panel.append(el("h3","O que têm em comum"),el("p",r.common),el("h3","Como se distinguem e se relacionam"),el("p",r.relation),comparisonSources(r));
    if(ownerMode)panel.append(personalNote({id:C.key(r),term:C.title(r,conceptById)}));
  }else{
    panel.append(el("h3","Comparação livre"),el("p","Este par ainda não possui comparação curada. As definições são exibidas lado a lado, sem inferir uma relação entre elas.","muted"));
    const links=[];
    for(const [from,to] of [[first,second],[second,first]]){
      if(!from.related.includes(to.id))continue;
      const manual=ownerMode?local.learning.types[from.id+"|"+to.id]?.type:undefined;
      const type=window.LexiconGraph?.annotation(from.id,to.id,manual)?.type;
      links.push(from.term+" → "+to.term+" · "+(type?L.TYPES[type]:"Associação não classificada"));
    }
    if(links.length){panel.append(el("h3","Conexões cadastradas na rede"));for(const link of links)panel.append(el("p",link));}
  }
  result.append(panel);
}
function weekStart(at){const d=new Date(at);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime();}
function renderEvolution(){
  if(!ownerMode)return;
  const state=local.learning,summary=$("evolution-summary"),chart=$("evolution-chart"),cal=$("evolution-calibration"),ratings=$("evolution-ratings");
  summary.replaceChildren();chart.replaceChildren();cal.replaceChildren();ratings.replaceChildren();
  const total=state.reviews.length,good=state.reviews.filter(e=>e.grade==="good").length;
  for(const [value,label] of [[total,"Revisões registradas"],[total?Math.round(good/total*100)+"%":"—","Lembrei (autoavaliação)"],[concepts.filter(c=>confidenceFor(c.id)===5).length,"Confiança 5 atual"],[Object.keys(state.notes).filter(id=>L.latest(state,id)).length,"Compreensões pessoais"]]){
    const box=el("div");box.append(el("strong",String(value)),el("small",label));summary.append(box);
  }
  const groups=new Map();
  for(const r of state.reviews){const w=weekStart(r.at);if(!groups.has(w))groups.set(w,{good:0,hard:0,again:0});groups.get(w)[r.grade]++;}
  const weeks=[...groups].sort((a,b)=>a[0]-b[0]).slice(-12);
  const max=Math.max(1,...weeks.map(([,x])=>x.good+x.hard+x.again));
  if(!weeks.length)chart.append(el("p","Ainda não há revisões registradas nesta versão. O histórico começa com a primeira avaliação.","muted"));
  else{
    for(const [w,x] of weeks){
      const row=el("div",undefined,"evolution-row"),track=el("div",undefined,"evolution-track");
      const count=x.good+x.hard+x.again;
      for(const grade of ["good","hard","again"]){const bar=el("span",undefined,"review-bar "+grade);bar.style.width=(x[grade]/max*100)+"%";bar.title=L.GRADE[grade]+": "+x[grade];track.append(bar);}
      row.append(el("span",new Date(w).toLocaleDateString("pt-BR"),"muted"),track,el("span",String(count),"muted"));row.setAttribute("aria-label",new Date(w).toLocaleDateString("pt-BR")+": "+x.good+" lembrei, "+x.hard+" difícil, "+x.again+" não lembrei");chart.append(row);
    }
    chart.append(el("p","Verde: lembrei · Ocre: difícil · Vermelho: não lembrei","muted"));
  }
  const mastery=$("evolution-mastery");mastery.replaceChildren();
  const changesByWeek=new Map();
  for(const e of state.ratings){if(e.kind!=="confidence"||!activeIds.has(e.id))continue;const w=weekStart(e.at);changesByWeek.set(w,(changesByWeek.get(w)||0)+(e.level===5?1:0)-(e.previous===5?1:0));}
  const masterWeeks=[...changesByWeek.keys()].sort((a,b)=>b-a);
  let mastered=concepts.filter(c=>confidenceFor(c.id)===5).length;
  const masteryRows=[];
  for(const w of masterWeeks){masteryRows.push({w,count:mastered});mastered-=changesByWeek.get(w);}
  if(!masteryRows.length)mastery.append(el("p","A evolução de confiança começará com sua próxima alteração de nível.","muted"));
  else for(const {w,count} of masteryRows.slice(0,12).reverse()){
    const row=el("div",undefined,"evolution-row"),track=el("div",undefined,"evolution-track"),bar=el("span",undefined,"review-bar good");
    bar.style.width=Math.max(0,Math.min(100,count/Math.max(1,concepts.length)*100))+"%";
    track.append(bar);row.append(el("span",new Date(w).toLocaleDateString("pt-BR"),"muted"),track,el("span",String(count),"muted"));mastery.append(row);
  }
  const high=state.reviews.filter(e=>e.confidence>=4),missed=high.filter(e=>e.grade!=="good");
  cal.append(el("p",high.length?"Das "+high.length+" revisões iniciadas com confiança 4 ou 5, "+missed.length+" foram marcadas como difíceis ou não lembradas.":"Ainda não há revisões com confiança 4 ou 5.","muted"));
  const gaps=new Map();
  for(const r of missed)gaps.set(r.id,(gaps.get(r.id)||0)+1);
  for(const [id,n] of [...gaps].sort((a,b)=>b[1]-a[1]).slice(0,15)){const c=conceptById.get(id),r=C.byKey(id);if(c||(r&&activeIds.has(r.a)&&activeIds.has(r.b))){const row=el("div",undefined,"between");row.append(button(r?C.title(r,conceptById):c.term,()=>r?openComparison(r.a,r.b):showConcept(id)),el("span",n+" revisões","muted"));cal.append(row);}}
  const changes=[...state.ratings].sort((a,b)=>b.at-a.at);
  if(!changes.length)ratings.append(el("p","As próximas avaliações ficarão registradas aqui.","muted"));
  else{
    ratings.append(el("p","Últimas "+Math.min(changes.length,30)+" de "+changes.length+" alterações registradas.","muted"));
    for(const r of changes.slice(0,30)){const c=conceptById.get(r.id);const row=el("div",undefined,"between rating-history-row");row.append(el("span",(c?c.term:r.id)+" · "+({confidence:"Confiança",importance:"Importância",interest:"Interesse"}[r.kind])+" "+(r.level||"—")),el("small",new Date(r.at).toLocaleString("pt-BR"),"muted"));ratings.append(row);}
  }
}
function currentProgress(id){return owns(local.progress,id)?local.progress[id]:null;}
function reviewId(c){return c.reviewKey||c.id;}
function due(c,now=Date.now()){const p=currentProgress(reviewId(c));return !p||p.due<=now;}
function studyConcepts(){
  const cat=$("study-category").value;if(!ownerMode)return concepts.filter(c=>!cat||c.category===cat);
  const imp=$("study-importance").value,conf=$("study-confidence").value,interest=$("study-interest").value;
  return concepts.filter(c=>importanceFor(c.id)>0&&(!cat||c.category===cat)&&(!imp||importanceFor(c.id)===Number(imp))&&(!conf||confidenceFor(c.id)===Number(conf))&&(!interest||interestFor(c.id)===Number(interest)));
}
function studyCards(){
  const list=studyConcepts(),format=studyFormat();
  if(format!=="relational"&&format!=="differential")return list;
  const eligible=new Map(list.map(c=>[c.id,c]));
  return curatedPairs().filter(r=>format==="relational"||["differential","opposition"].includes(r.kind))
    .map(r=>{const anchor=eligible.get(r.a)||eligible.get(r.b);return anchor?{...anchor,comparison:r,reviewKey:C.key(r)}:null;}).filter(Boolean);
}
function needOrder(a,b) {
  const scoreA = needFor(a.id), scoreB = needFor(b.id);
  return (scoreB === null ? -1 : scoreB) - (scoreA === null ? -1 : scoreA) ||
    importanceFor(b.id) - importanceFor(a.id) || collator.compare(a.term,b.term);
}
function applyStudyOrder(list){
  const order=$("study-order").value;
  if(order==="adaptive"){const scores=new Map(list.map(c=>[reviewId(c),L.priority(local.learning,currentProgress(reviewId(c)),reviewId(c),importanceFor(c.id),confidenceFor(c.id),interestFor(c.id))]));list.sort((a,b)=>scores.get(reviewId(b))-scores.get(reviewId(a))||collator.compare(a.term,b.term));}
  if(order==="importance")list.sort((a,b)=>importanceFor(b.id)-importanceFor(a.id)||collator.compare(a.term,b.term));
  if(order==="interest")list.sort((a,b)=>interestFor(b.id)-interestFor(a.id)||importanceFor(b.id)-importanceFor(a.id)||collator.compare(a.term,b.term));
  if(order==="confidence")list.sort((a,b)=>(confidenceFor(a.id)||6)-(confidenceFor(b.id)||6)||collator.compare(a.term,b.term));
  return list;
}
function matrixConcepts(){const cat=$("matrix-category").value,interest=$("matrix-interest").value;return concepts.filter(c=>(!cat||c.category===cat)&&(!interest||interestFor(c.id)===Number(interest)));}
function renderMatrix(){
  const list=matrixConcepts(),table=$("matrix-table");table.replaceChildren();
  const head=el("tr");const corner=el("th","Importância");corner.scope="col";head.append(corner);
  for(let j=1;j<=5;j++){const th=el("th");th.scope="col";const badge=el("div",String(j),"matrix-level");badge.dataset.level=String(j);th.append(badge);head.append(th);}
  const thead=el("thead");thead.append(head);table.append(thead);
  const tbody=el("tbody");
  for(let i=5;i>=1;i--){
    const row=el("tr");const header=el("th",IMPORTANCE_LABELS[i]);header.scope="row";row.append(header);
    for(let j=1;j<=5;j++){
      const n=list.filter(c=>importanceFor(c.id)===i&&confidenceFor(c.id)===j).length;
      const td=el("td");const b=button(n?String(n):"—",()=>{matrixCell=[i,j];renderMatrix();},"matrix-cell");
      b.setAttribute("aria-label",IMPORTANCE_LABELS[i]+", confiança "+j+": "+n+" conceitos");
      b.setAttribute("aria-pressed",String(matrixCell[0]===i&&matrixCell[1]===j));td.append(b);row.append(td);
    }
    tbody.append(row);
  }
  table.append(tbody);
  const detail=$("matrix-detail");detail.replaceChildren();
  const [i,j]=matrixCell;
  const matches=list.filter(c=>importanceFor(c.id)===i&&confidenceFor(c.id)===j);
  detail.append(el("h3",IMPORTANCE_LABELS[i]+" · Confiança "+j),el("p",matches.length+" conceitos","muted"));
  if(matches.length){const ul=el("ul",undefined,"matrix-list");for(const c of matches){const li=el("li");li.append(button(c.term,()=>showConcept(c.id)),el("span","Interesse: "+(interestFor(c.id)||"—"),"muted"));ul.append(li);}detail.append(ul);}
  else detail.append(el("p","Nenhum conceito nesta combinação.","muted"));
  const root=$("matrix-ranking");root.replaceChildren();
  const ranked=list.filter(c=>needFor(c.id)!==null).sort(needOrder);
  const pending=list.filter(c=>needFor(c.id)===null);
  if(ranked.length){
    const buildRows=items=>{const ul=el("ul",undefined,"matrix-list");for(const c of items){const li=el("li");li.append(button(c.term,()=>showConcept(c.id)),el("span","I "+(interestFor(c.id)||"—")+" · "+needFor(c.id)+"/25","rank-score"));ul.append(li);}return ul;};
    root.append(buildRows(ranked.slice(0,20)));
    if(ranked.length>20){const rest=el("details");rest.append(el("summary","Ver outros "+(ranked.length-20)+" conceitos classificados"),buildRows(ranked.slice(20)));root.append(rest);}
  }else root.append(el("p","Classifique importância e confiança no dicionário para gerar sua lista.","muted"));
  const unknown=el("details");unknown.append(el("summary",pending.length+" conceitos aguardando classificação"));
  if(pending.length){const ul=el("ul",undefined,"matrix-list");for(const c of pending){const li=el("li");li.append(button(c.term,()=>showConcept(c.id)),el("span",(importanceFor(c.id)?IMPORTANCE_LABELS[importanceFor(c.id)]:"Sem importância")+" · "+(confidenceFor(c.id)?"C"+confidenceFor(c.id):"Sem confiança"),"muted"));ul.append(li);}unknown.append(ul);}
  root.append(unknown);
}
function stats(){
  const list=studyCards();
  $("due-count").textContent=list.filter(c=>due(c)).length;
  $("studied-count").textContent=list.filter(c=>currentProgress(reviewId(c))).length;
  $("total-count").textContent=list.length;
}
function delayFor(grade,id){
  const progress=currentProgress(id);
  const interval=progress ? progress.interval : 0;
  if(grade==="again")return 10/1440;
  if(grade==="hard")return Math.min(365,Math.max(1,Math.ceil(interval*1.2)));
  return Math.min(365,Math.max(3,Math.ceil(interval*2.5)));
}
function resetQueue(shuffle=false){
  const list=studyCards();
  queue=applyStudyOrder(list.filter(c=>$("study-mode").value==="all"||due(c)));
  if(shuffle)for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]];}
  position=0;revealed=false;resetRecall();renderCard();
}
function cardRatingChanged(c){
  if(!studyCards().some(x=>reviewId(x)===reviewId(c)&&x.id===c.id)){
    queue.splice(position,1);
    position=Math.min(position,Math.max(0,queue.length-1));
    revealed=false;resetRecall();
    renderCard();
  }else stats();
}
function resetRecall(){$("recall-answer").value="";}
function studyFormat(){return L.MODES[$("study-format").value]?$("study-format").value:"definition";}
function renderCard(){
  stats();
  const c=queue[position];
  $("recall-panel").hidden=!c;
  $("card").hidden=!c;$("empty").hidden=!!c;$("restart").hidden=!!c;
  $("card").setAttribute("aria-expanded",String(!!c&&revealed));
  $("card").setAttribute("aria-controls","card-layers");
  $("card-layers").hidden=!c||!revealed;$("card-layers").replaceChildren();
  if(c&&revealed){const layers=definitionLayers(c,true);if(layers)$("card-layers").append(layers);if(ownerMode&&(!c.definition||!c.deepDefinition||!c.referenceDefinition))$("card-layers").append(button("Editar explicações",()=>openEditor(c)));const items=c.related.map(id=>conceptById.get(id)).filter(Boolean);if(items.length){const row=el("div",undefined,"related");row.append(el("span","Conceitos relacionados:","muted"));for(const item of items)row.append(button(item.term,()=>showConcept(item.id)));$("card-layers").append(row);}}
  $("card-importance").hidden=!c||!ownerMode;$("card-importance").replaceChildren();if(c&&ownerMode)$("card-importance").append(importanceControl(c,()=>cardRatingChanged(c)));
  $("card-interest").hidden=!c||!ownerMode;$("card-interest").replaceChildren();if(c&&ownerMode)$("card-interest").append(interestControl(c,()=>cardRatingChanged(c)));
  $("card-confidence").hidden=!c||!ownerMode;$("card-confidence").replaceChildren();
  if(c&&ownerMode)$("card-confidence").append(confidenceControl(c,()=>cardRatingChanged(c)));
  $("grades").hidden=!ownerMode||!c||!revealed||(!c.definition&&!c.comparison);
  $("prev").disabled=!c||position===0;$("next").disabled=!c||position===queue.length-1;
  $("shuffle").disabled=queue.length<2;
  $("progress").textContent=c?`${position+1} de ${queue.length}`:"0 cartões";
  if(!c){$("empty").textContent=!studyCards().length&&["relational","differential"].includes(studyFormat())?"Não há comparações curadas disponíveis para estes filtros. Altere o domínio, os filtros ou a modalidade.":!studyConcepts().length?"Nenhum conceito ativo corresponde a estes filtros. Altere o domínio ou os filtros.":$("study-mode").value==="due"?"Sem cartões pendentes nesta seleção. Você pode estudar todos os conceitos ou voltar mais tarde.":"Sem conceitos nesta categoria.";return;}
  const formatMode=studyFormat();
  const prompt=c.comparison?C.prompt(c.comparison,conceptById,formatMode):L.prompt(c,formatMode,conceptById);
  $("face").textContent=revealed?"RESPOSTA DE REFERÊNCIA":L.MODES[formatMode].toUpperCase();
  $("card-text").textContent=revealed?prompt.answer:prompt.question;
  $("card-example").textContent=revealed&&formatMode==="definition"?c.example:"";
  $("hint").textContent=revealed?"Toque para voltar à pergunta":"Toque para revelar a resposta";
  if(revealed&&prompt.detail)$("card-layers").prepend(el("p",prompt.detail,"muted"));
  if(revealed&&prompt.pair)$("card-layers").append(button("Comparar conceitos",()=>openComparison(c.id,prompt.pair.id)));
  if(c.comparison){
    if(ownerMode)$("card-importance").prepend(el("p","Classificações do verbete "+c.term+" · revisão registrada para o par.","muted"));
    if(revealed){
      $("card-layers").prepend(comparisonSources(c.comparison));
      $("card-layers").append(button("Abrir comparação completa",()=>openComparison(c.comparison.a,c.comparison.b)));
      const other=conceptById.get(C.other(c.comparison,c.id)),detail=el("details",undefined,"definition-layer");
      if(other){detail.append(el("summary","Consultar explicações de "+other.term),el("p",readableDefinition(other.definition)||"Definição pendente."));const layers=definitionLayers(other,true);if(layers)detail.append(layers);$("card-layers").append(detail);}
      if(ownerMode)$("card-layers").append(personalNote({id:reviewId(c),term:C.title(c.comparison,conceptById)}));
    }
  }else if(revealed&&ownerMode)$("card-layers").append(personalNote(c));
  const format=n=>n+" "+(n===1?"dia":"dias");
  $("hard-delay").textContent=format(delayFor("hard",reviewId(c)));
  $("good-delay").textContent=format(delayFor("good",reviewId(c)));
}
function move(delta){const next=position+delta;if(next>=0&&next<queue.length){position=next;revealed=false;resetRecall();renderCard();}}
function grade(value){
  if(!ownerMode||!Object.hasOwn(L.GRADE,value))return;
  const c=queue[position];if(!c||!revealed||(!c.definition&&!c.comparison))return;
  const interval=delayFor(value,reviewId(c));
  local.progress[reviewId(c)]={interval,due:Date.now()+interval*DAY};
  L.recordReview(local.learning,reviewId(c),value,studyFormat(),confidenceFor(c.id),importanceFor(c.id),interestFor(c.id));
  persist();
  queue.splice(position,1);position=Math.min(position,Math.max(0,queue.length-1));revealed=false;resetRecall();renderCard();
}
function relationOptions(related=[],exclude=""){
  const list=$("relation-options");const fragment=document.createDocumentFragment();
  for(const c of [...concepts,...archived.filter(c=>related.includes(c.id))].filter(c=>c.id!==exclude)){
    const label=el("label");const check=el("input");check.type="checkbox";check.value=c.id;check.checked=related.includes(c.id);
    label.append(check,document.createTextNode(c.term));fragment.appendChild(label);
  }
  list.replaceChildren(fragment);
}
function clearEditor(){
  $("editor").reset();$("edit-id").value="";$("save").textContent="Adicionar conceito";relationOptions();
}
function openEditor(c){
  if(!ownerMode)return;
  selectMode("manage");$("edit-id").value=c.id;$("term").value=c.term;$("definition").value=c.definition;$("deep-definition").value=c.deepDefinition;$("reference-definition").value=c.referenceDefinition;$("deep-source").value=c.deepSource;$("reference-source").value=c.referenceSource;$("example").value=c.example;$("edit-category").value=c.category;
  relationOptions(c.related,c.id);$("save").textContent="Salvar alterações";$("term").focus();
}
function nextId(term){const root=slug(term);let id=root,i=2;while(conceptById.has(id))id=root+"-"+i++;return id;}
function saveEditor(event){
  event.preventDefault();
  if(!ownerMode)return;
  const term=$("term").value.trim(),definition=$("definition").value.trim(),category=$("edit-category").value.trim();
  if(!term||!category){note("Preencha termo e categoria.");return;}
  const id=$("edit-id").value||nextId(term);
  const related=[...$("relation-options").querySelectorAll("input:checked")].map(x=>x.value);
  const [c]=validate([{id,term,definition,deepDefinition:$("deep-definition").value,referenceDefinition:$("reference-definition").value,deepSource:$("deep-source").value,referenceSource:$("reference-source").value,example:$("example").value.trim(),category,related,reactivated:conceptById.get(id)?.reactivated===true,contentVersion:7}]);
  local.overrides=local.overrides.filter(x=>x.id!==id).concat(c);mergeConcepts();
  if(persist())note("Conceito salvo neste navegador. Exporte os conceitos para publicar a alteração.");
  clearEditor();renderDictionary();stats();
}
function download(name,object){
  const url=URL.createObjectURL(new Blob([JSON.stringify(object,null,2)+"\n"],{type:"application/json"}));
  const a=el("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function importFile(){
  if(!ownerMode)return;
  const file=$("import-file").files[0];if(!file){note("Selecione um arquivo JSON.");return;}
  try{
    const parsed=JSON.parse(await file.text());
    const incoming=validate(Array.isArray(parsed)?parsed:parsed.concepts);
    const progress=Array.isArray(parsed)?{}:validateProgress(parsed.progress||{});
    const selected=Array.isArray(parsed)?null:parsed.selected===undefined?null:validateSelection(parsed.selected);
    const confidence=Array.isArray(parsed)||parsed.confidence===undefined?null:validateConfidence(parsed.confidence);
    const importance=Array.isArray(parsed)||parsed.importance===undefined?null:validateConfidence(parsed.importance);
    const interest=Array.isArray(parsed)||parsed.interest===undefined?null:validateConfidence(parsed.interest);
    const learning=Array.isArray(parsed)||parsed.learning===undefined?null:L.validate(parsed.learning);
    const ids=new Set(incoming.map(c=>c.id));
    if(!confirm(`Importar ${incoming.length} conceitos? Os mesmos IDs serão atualizados neste navegador.`))return;
    local.overrides=local.overrides.filter(c=>!ids.has(c.id)).concat(incoming.map(c=>conceptById.get(c.id)?.reactivated===true?{...c,reactivated:true}:c));
    if(selected!==null)local.selected=selected;
    if(confidence!==null)local.confidence=confidence;
    if(importance!==null)local.importance=importance;
    if(interest!==null)local.interest=interest;
    if(learning!==null)local.learning=L.merge(local.learning,learning);
    for(const [id,p] of Object.entries(progress)){if(!currentProgress(id)||p.due>=currentProgress(id).due)local.progress[id]=p;}
    mergeConcepts();clearEditor();renderDictionary();stats();$("import-file").value="";
    if(persist())note("Importação concluída. Os dados estão neste navegador.");
  }catch(e){note("Importação recusada: "+e.message);}
}
// Validate the HTML before accessing any controls. This also gives
// an actionable message if only script.js was updated on GitHub Pages.
const REQUIRED_IDS = [
  "dictionary", "flashcards", "matrix", "manage", "search", "category",
  "workspace-home", "workspace-list", "workspace-archived", "workspace-context", "workspace-name", "workspace-create", "workspace-home-status", "workspace-back", "workspace-current-name", "workspace-rename-name", "workspace-rename", "workspace-archive", "workspace-concept-term", "workspace-concept-definition", "workspace-concept-domain", "workspace-concept-add", "workspace-status", "domain-panel", "representation-heading-title", "python-token-legend",
  "domain-scope", "domain-count", "domain-edit-target", "domain-name", "domain-parent", "domain-add", "domain-rename", "domain-move", "domain-archive", "domain-link-concept", "domain-link-target", "domain-associations", "domain-link", "domain-unlink", "domain-result",
  "confidence-filter", "importance-filter", "interest-filter", "selected-only", "selected-count",
  "archive-view", "archive-count", "archive-note", "clear", "count", "results", "alphabet-index",
  "matrix-category", "matrix-interest", "matrix-table", "matrix-detail", "matrix-ranking",
  "study-category", "study-importance", "study-confidence", "study-interest", "study-order",
  "study-mode", "due-count", "studied-count", "total-count", "card", "empty",
  "study-format", "recall-panel", "recall-answer", "compare-a", "compare-b", "compare-result", "compare-mode", "compare-kind", "compare-kind-wrap", "compare-count", "compare-catalog", "compare-suggestions", "representations", "representation-search", "representation-concept", "representation-result", "representation-count", "evolution-summary", "evolution-chart", "evolution-mastery", "evolution-calibration", "evolution-ratings", "restart", "card-layers", "card-importance", "card-interest", "card-confidence", "grades",
  "prev", "next", "shuffle", "progress", "face", "card-text", "card-example",
  "hint", "hard-delay", "good-delay", "relation-options", "editor", "edit-id",
  "save", "term", "definition", "deep-definition", "reference-definition",
  "deep-source", "reference-source", "example", "edit-category", "import-file",
  "cancel-edit", "export-concepts", "export-backup", "import", "reset-overrides"
];

function on(id, event, handler) {
  $(id).addEventListener(event, function (e) {
    try {
      Promise.resolve(handler(e)).catch(reportError);
    } catch (error) {
      reportError(error);
    }
  });
}

function bindEvents() {
  document.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => {
    try { selectMode(b.dataset.mode); } catch (error) { reportError(error); }
  }));
  for (const id of ["selected-only", "confidence-filter", "importance-filter", "interest-filter", "category"]) {
    on(id, "change", renderDictionary);
  }
  on("matrix-category", "change", renderMatrix);
  on("matrix-interest", "change", renderMatrix);
  for (const id of ["study-importance", "study-confidence", "study-interest", "study-order", "study-category", "study-mode"]) {
    on(id, "change", () => resetQueue());
  }
  on("archive-view","change",()=>{
    activeLetter="";
    $("category").value="";
    updateCategories();
    renderDictionary();
  });
  let pendingSearch;
  on("search", "input", () => {
    activeLetter="";
    clearTimeout(pendingSearch);
    pendingSearch = setTimeout(() => {
      try { renderDictionary(); } catch (error) { reportError(error); }
    }, 100);
  });
  on("clear", "click", () => {
    clearTimeout(pendingSearch);
    $("search").value = "";
    activeLetter="";
    renderDictionary();
    $("search").focus();
  });
  on("study-format","change",()=>resetQueue());
  for(const id of ["compare-a","compare-b","compare-kind","compare-mode"])on(id,"change",renderCompare);
  on("representation-search","input",renderRepresentations);
  on("representation-concept","change",renderRepresentations);
  on("shuffle", "click", () => resetQueue(true));
  on("restart", "click", () => resetQueue());
  on("card", "click", () => {
    revealed = !revealed;
    renderCard();
  });
  on("prev", "click", () => move(-1));
  on("next", "click", () => move(1));
  document.querySelectorAll("[data-grade]").forEach(b => b.addEventListener("click", () => {
    try { grade(b.dataset.grade); } catch (error) { reportError(error); }
  }));
  if(!ownerMode)return;
  on("editor", "submit", saveEditor);
  on("cancel-edit", "click", clearEditor);
  on("export-concepts", "click", () => download("concepts.json", concepts));
  on("export-backup", "click", () => download("lexicon-backup.json",backupCloudState(local)));
  on("import", "click", importFile);
  on("reset-overrides", "click", () => {
    if (!confirm("Descartar as alterações locais dos conceitos e usar a base publicada? O progresso de revisão, a seleção, importância, interesse e confiança serão mantidos.")) return;
    local.overrides = [];
    mergeConcepts();
    clearEditor();
    renderDictionary();
    stats();
    if (persist()) note("Base publicada restaurada neste navegador.");
  });
}

function cloudState() {
  return JSON.parse(JSON.stringify(local));
}
function validateCloudState(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Dados da nuvem inválidos.");
  for (const key of ["overrides","progress","selected","confidence","importance"]) {
    if (!owns(value,key)) throw Error("Campo da nuvem ausente: " + key);
  }
  return {
    overrides:validate(value.overrides),
    progress:validateProgress(value.progress),
    selected:validateSelection(value.selected),
    confidence:validateConfidence(value.confidence),
    importance:validateConfidence(value.importance),
    interest:validateConfidence(owns(value,"interest")?value.interest:{}),
    learning:L.validate(value.learning)
  };
}
function applyCloudState(value) {
  const next = validateCloudState(value);
  // Preserve the existing storage key and commit locally before changing the UI.
  if (localReadIssue || localStorage.getItem(KEY) !== lastLocalWrite) {
    throw Error("Dados locais divergentes. Exporte um backup e recarregue antes de receber a nuvem.");
  }
  const raw = JSON.stringify(next);
  localStorage.setItem(KEY, raw);
  lastLocalWrite = raw;
  local = next;
  mergeConcepts();
  if (mode === "dictionary") renderDictionary();
  else if (mode === "flashcards") resetQueue();
  else if (mode === "matrix") renderMatrix();
  else if (mode === "graph"&&graph) graph.render();
  else if (mode === "compare") renderCompare();
  else if (mode === "representations") renderRepresentations();
  else if (mode === "evolution") renderEvolution();
  // Do not reset a form the user might be editing.
  stats();
}
function backupCloudState(value) {
  const data = validateCloudState(value);
  const merged = new Map(archiveBase.map(c => [c.id,c]));
  base.forEach(c=>merged.set(c.id,c));
  data.overrides.forEach(c => merged.set(c.id,withPublicDefaults(c,merged.get(c.id))));
  return {
    concepts:Array.from(merged.values()).sort((a,b)=>collator.compare(a.term,b.term)),
    progress:data.progress, selected:data.selected,
    confidence:data.confidence, importance:data.importance, interest:data.interest, learning:data.learning
  };
}
async function init() {
  const missing = REQUIRED_IDS.filter(id => !$(id));
  if (missing.length) {
    throw new Error("O index.html não corresponde a esta versão do script.js. Atualize os dois arquivos. Elementos ausentes: " + missing.join(", "));
  }
  const access=Object.freeze({role:"reader",user:null});
  ownerMode=false;
  if(ownerMode)readLocal();
  else {$("study-mode").value="all";$("study-order").value="manual";}
  try {
    const response = await fetch("./concepts.json", {cache: "no-cache"});
    if (!response.ok) throw new Error("HTTP " + response.status);
    base = validate(await response.json());
  } catch (error) {
    console.error("[Lexicon] concepts.json:", error);
    note(location.protocol === "file:"
      ? "Abra o site pelo GitHub Pages ou por um servidor local; o navegador pode bloquear JSON local."
      : "Não foi possível carregar concepts.json: " + error.message + ". Verifique o arquivo no GitHub.");
  }
  if(ownerMode)try {
    const response=await fetch("./archived-concepts.json",{cache:"no-cache"});
    if(!response.ok)throw Error("HTTP "+response.status);
    archiveBase=validate(await response.json());
  } catch(error) {
    console.warn("[Lexicon] Acervo anterior indisponível.",error);
    note("Não foi possível carregar o acervo anterior. O dicionário ativo continua disponível; suas avaliações não foram apagadas.");
  }
  mergeConcepts();
  if(ownerMode)clearEditor();
  bindEvents();
  bindTaxonomy();
  bindWorkspaces();
  if(window.LexiconGraph)graph=window.LexiconGraph.mount({
    getConcepts:()=>concepts, isOwner:()=>ownerMode,
    getConfidence:confidenceFor, getImportance:importanceFor, getInterest:interestFor,
    openConcept:showConcept, openComparison,
    getAnnotation:(from,to)=>ownerMode?local.learning.types[from+"|"+to]?.type:undefined,
    setAnnotation:(from,to,type)=>{
      if(!ownerMode||!Object.hasOwn(L.TYPES,type)||!conceptById.get(from)?.related.includes(to))return;
      local.learning.types[from+"|"+to]={type,at:Date.now()};
      persist();
    }
  });
  showWorkspaceHome();
  $("workspace").hidden=false;
  if (ownerMode && window.LexiconSync) {
    cloud = window.LexiconSync.start({
      owner:true, ownerId:access.user.id, get:cloudState, validate:validateCloudState, apply:applyCloudState,
      healthy:()=>!localReadIssue && localStorage.getItem(KEY) === lastLocalWrite,
      backup:backupCloudState, download,
      export:(data,name)=>download(name,backupCloudState(data))
    });
  } else if (ownerMode && $("cloud-status")) {
    $("cloud-status").textContent = "Módulo da nuvem ausente. O Lexicon continua em modo local.";
  }
}

function start() {
  init().catch(error=>{console.error(error);$("workspace").hidden=false;$("auth-message").textContent="Não foi possível carregar o Lexicon. Recarregue após conferir os arquivos: "+error.message;});
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start, {once: true});
} else {
  start();
}
})();
