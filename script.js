/* Lexicon 12; avaliação por workspace e aprendizagem isolada. */
(function () {
"use strict";

let workspaceConfig=null,registry=null,workspaceId="";
const catalogs=new Map(),phoneticMetadata=new Map(),olfactoryMetadata=new Map(),philosophyMetadata=new Map(),workspacePrivate=new Map();
let originalSnapshot=null,privateSnapshot=null;
let CAN_WRITE=false;
let publishedOK=false,archiveOK=false;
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
let graph = null, assessment=null, assessmentReviewIds=null;
let ownerMode=false, guestMode=false;
const guestStates=new Map();
const studyView=()=>ownerMode||guestMode;
const guestKey=id=>"lexicon-v11-guest-study-v1-"+id;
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
const blankLocal=()=>({
  overrides: [],
  progress: Object.create(null),
  selected: [],
  confidence: Object.create(null),
  importance: Object.create(null),
  interest: Object.create(null),
  learning:L.blank()
});
let local=blankLocal();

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

function activeCloud(){return workspaceId==="python"?cloud:workspacePrivate.get(workspaceId)?.sync;}
function persist(){
  if(guestMode)return saveGuest();
  const sync=activeCloud();
  if(!ownerMode||!CAN_WRITE||!sync||document.body.dataset.role!=="owner")return false;
  return sync.changed(local,workspaceId);
}
function guestPayload(value){
  const {progress,selected,confidence,importance,interest,learning}=value;
  return {progress,selected,confidence,importance,interest,learning};
}
function guestEnvelope(id,value){
  return {format:"lexicon-guest-study",version:1,workspaceId:id,data:guestPayload(value)};
}
function readGuestEnvelope(id,envelope){
  if(!envelope||envelope.format!=="lexicon-guest-study"||envelope.version!==1||envelope.workspaceId!==id)throw Error("Arquivo de aprendizagem local ou workspace incompatível.");
  const raw=envelope.data;
  if(!raw||typeof raw!=="object"||Array.isArray(raw)||Object.keys(raw).sort().join("|")!=="confidence|importance|interest|learning|progress|selected")throw Error("Campos de aprendizagem inválidos.");
  const v=validateCloudState({...raw,overrides:[]});
  const known=new Set(registry.listConcepts(id).map(c=>c.id));
  const check=(key,allowPair=true)=>{
    if(known.has(key))return;
    const r=allowPair?C.byKey(key):null;
    if(!r||!known.has(r.a)||!known.has(r.b))throw Error("Conceito não pertence ao catálogo deste workspace: "+key);
  };
  for(const k of ["confidence","importance","interest","progress"]){
    if(Object.keys(raw[k]).length!==Object.keys(v[k]).length)throw Error("Classificação ou revisão inválida.");
    Object.keys(v[k]).forEach(x=>check(x,k==="progress"));
  }
  if(raw.selected.length!==v.selected.length)throw Error("Seleção inválida.");
  v.selected.forEach(x=>check(x,false));
  Object.keys(v.learning.notes).forEach(x=>check(x));
  for(const e of [...v.learning.reviews,...v.learning.ratings])check(e.id);
  for(const key of Object.keys(v.learning.types))key.split("|").forEach(x=>check(x,false));
  validateAssessmentScope(id,v.learning.assessments);
  K.assertScope(v.learning.collections,id,x=>check(x,false));
  // Historic assessment IDs may survive removal of a concept from the published catalog.
  return v;
}
function guestStatus(message){
  $("guest-status").textContent=message;
}
function loadGuest(id){
  let entry=guestStates.get(id);
  if(entry){
    guestStatus(entry.message);
    return entry.state;
  }
  entry={state:blankLocal(),expected:null,blocked:false,message:"Seu progresso fica somente neste navegador."};
  try{
    entry.expected=window.localStorage.getItem(guestKey(id));
    if(entry.expected!==null)entry.state=readGuestEnvelope(id,JSON.parse(entry.expected));
  }catch(error){
    entry.blocked=true;entry.message="Não foi possível ler os dados locais. O arquivo anterior não será sobrescrito. Você pode estudar e exportar o progresso desta sessão.";
  }
  guestStates.set(id,entry);guestStatus(entry.message);return entry.state;
}
function saveGuest(next=local){
  // Never call either cloud module, even if a session becomes available mid-page.
  if(!guestMode||ownerMode||document.body.dataset.role==="owner")return false;
  const entry=guestStates.get(workspaceId);
  if(!entry)return false;
  try{
    if(entry.blocked)throw Error("Armazenamento bloqueado; recarregue após guardar um backup.");
    if(window.localStorage.getItem(guestKey(workspaceId))!==entry.expected)throw Error("Outra aba alterou os dados. Exporte o progresso desta aba antes de recarregar.");
    const envelope=guestEnvelope(workspaceId,next);
    const serialized=JSON.stringify(envelope);
    window.localStorage.setItem(guestKey(workspaceId),serialized);
    entry.expected=serialized;entry.state=next;entry.message="Progresso salvo neste navegador.";guestStatus(entry.message);return true;
  }catch(error){
    entry.blocked=true;entry.message="Progresso não gravado: "+(error.message||"armazenamento indisponível")+". Exporte um backup antes de sair.";guestStatus(entry.message);note(entry.message);return false;
  }
}
function bindGuest(){
  on("guest-export","click",()=>{if(guestMode&&!ownerMode)download("lexicon-progresso-"+workspaceId+".json",guestEnvelope(workspaceId,local));});
  on("guest-import","click",async()=>{
    if(!guestMode||ownerMode)return;
    const target=workspaceId,file=$("guest-file").files[0];
    if(!file){guestStatus("Escolha um arquivo JSON de progresso.");return;}
    try{
      if(file.size>20*1024*1024)throw Error("Arquivo excede 20 MB.");
      const next=readGuestEnvelope(target,JSON.parse(await file.text()));
      if(!guestMode||ownerMode||workspaceId!==target||document.body.dataset.role==="owner")return;
      if(!confirm("Substituir somente seu progresso local de "+registry.name(target)+" pelo backup? Exporte o progresso atual antes, se quiser preservá-lo."))return;
      if(!saveGuest(next))return;
      local=next; $("guest-file").value=""; selectMode(mode);
      guestStatus("Backup importado neste navegador.");
    }catch(error){guestStatus("Importação recusada: "+error.message);}
  });
  window.addEventListener("storage",event=>{
    if(!guestMode)return;
    for(const [id,entry] of guestStates){
      if(event.key!==null&&event.key!==guestKey(id))continue;
      if(event.key!==null&&event.newValue===entry.expected)continue;
      entry.blocked=true;entry.message="Outra aba alterou o progresso. Exporte o progresso desta aba se necessário e recarregue.";
      if(id===workspaceId){guestStatus(entry.message);note(entry.message);}
    }
  });
}
function validate(array) {
  if(!Array.isArray(array)) throw Error("Esperava uma lista de conceitos.");
  const ids=new Set();
  return array.map(c=>{
    if(!c || typeof c.term!=="string" || !c.term.trim() || typeof c.definition!=="string") throw Error("Todo conceito precisa de termo e de um campo de definição (que pode ficar vazio).");
    const id=typeof c.id==="string" && /^[a-z0-9-]+$/.test(c.id) ? c.id : slug(c.term);
    if(ids.has(id)) throw Error("ID duplicado: "+id);
    ids.add(id);
    return {id,term:c.term.trim(),definition:c.definition.trim(),deepDefinition:typeof c.deepDefinition==="string"?c.deepDefinition.trim():"",referenceDefinition:typeof c.referenceDefinition==="string"?c.referenceDefinition.trim():"",deepSource:safeSource(c.deepSource),referenceSource:safeSource(c.referenceSource),example:typeof c.example==="string"?c.example:"",category:typeof c.category==="string"&&c.category.trim()?c.category.trim():"Geral",related:Array.isArray(c.related)?[...new Set(c.related.filter(x=>typeof x==="string"&&x!==id))]:[],...(c.reactivated===true?{reactivated:true}:{}),...(c.contentVersion===7?{contentVersion:7}:{}),...(typeof c.englishTerm==="string"&&c.englishTerm.trim()?{englishTerm:c.englishTerm.trim()}:{})};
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
  if(!studyView()||!CAN_WRITE)return;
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
    b.type="button";b.disabled=!CAN_WRITE;b.dataset.level=String(level);b.title=CONFIDENCE_LABELS[level];b.setAttribute("aria-label",level===0?"Remover avaliação":level+" — "+CONFIDENCE_LABELS[level]);
    b.addEventListener("click",()=>{setConfidence(c.id,level);refresh();if(onChange)onChange();});
    options.push(b);group.append(b);
  }
  wrap.append(label,group);refresh();return wrap;
}
const IMPORTANCE_LABELS=["Não classificado","Curioso","Útil","Importante","Necessário","Prioridade"];
function importanceFor(id){return owns(local.importance,id)?local.importance[id]:0;}
function setImportance(id,level){
  if(!studyView()||!CAN_WRITE)return;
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
  select.value=String(importanceFor(c.id));select.disabled=!CAN_WRITE;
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
  select.value=String(interestFor(c.id));select.disabled=!CAN_WRITE;
  select.addEventListener("change",()=>{
    if(!studyView()||!CAN_WRITE)return;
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
    level3.append(el("summary","Explicação extensa"),el("p",readableDefinition(c.referenceDefinition)||(c.referenceSource?"Consulte a referência original.":"Explicação extensa ainda não cadastrada."),"reference-copy"));
    const source3=sourceLine(c.referenceSource);if(source3)level3.append(source3);
    if(workspaceId==="filosofia"){
      const refs=philosophyMetadata.get(c.id)?.sources||[];
      if(refs.length){
        const bibliography=el("div",undefined,"definition-source");
        bibliography.append(el("p","Bibliografia e leituras de referência"));
        const list=el("ul");
        for(const ref of refs){const li=el("li"),a=el("a",ref.label);a.href=ref.url;a.target="_blank";a.rel="noopener noreferrer";li.append(a);list.append(li);}
        bibliography.append(list);level3.append(bibliography);
      }
    }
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
  if(!registry)registry=window.LexiconWorkspaces.create(base,window.LexiconTaxonomySeed,workspaceConfig,catalogs);
  if(workspaceId)loadWorkspaceConcepts();
}
function loadWorkspaceConcepts(){
  const entry=workspacePrivate.get(workspaceId);
  const snapshot=workspaceId==="python"?privateSnapshot:entry?.state;
  const sync=activeCloud();
  ownerMode=!!snapshot;
  CAN_WRITE=guestMode||(ownerMode&&!!sync&&sync.ready());
  document.body.dataset.privateView=String(ownerMode);
  document.body.dataset.studyView=String(studyView());
  const manageButton=document.querySelector('[data-mode="manage"]');if(manageButton)manageButton.hidden=!ownerMode||!CAN_WRITE;
  $("guest-panel").hidden=!guestMode;
  $("study-catalog-option").hidden=!guestMode;
  $("study-catalog-option").disabled=!guestMode;
  local=ownerMode?snapshot:guestMode?loadGuest(workspaceId):blankLocal();
  if(ownerMode&&workspaceId==="python"){loadPrivatePython();return;}
  if(ownerMode){loadPrivateCatalog();return;}
  concepts=registry.listConcepts(workspaceId).sort((a,b)=>collator.compare(a.term,b.term));
  archived=[];
  conceptById=new Map(concepts.map(c=>[c.id,c]));
  searchIndex=new Map(concepts.map(c=>[
    c.id,norm([c.term,c.englishTerm,c.definition,c.deepDefinition,c.referenceDefinition,c.example,c.category,
      ...c.related.map(id=>conceptById.get(id)?.term||"")].join(" "))
  ]));
  activeIds=new Set(concepts.map(c=>c.id));updateCategories();
}
function loadPrivatePython() {
  const archiveIds=new Set(archiveBase.map(c=>c.id));
  const baseIds=new Set(base.map(c=>c.id));
  const map=new Map(archiveBase.map(c=>[c.id,c]));
  base.forEach(c=>map.set(c.id,c));
  local.overrides.forEach(c=>map.set(c.id,withPublicDefaults(c,map.get(c.id))));
  const all=Array.from(map.values()).sort((a,b)=>collator.compare(a.term,b.term));
  // The curated collection is always 200 public terms, plus personal concepts
  // with new IDs and archived concepts the owner explicitly reactivates.
  concepts=all.filter(c=>baseIds.has(c.id)||!archiveIds.has(c.id)||c.reactivated===true);
  activeIds=new Set(concepts.map(c=>c.id));
  archived=all.filter(c=>!activeIds.has(c.id));
  conceptById=new Map(all.map(c=>[c.id,c]));
  searchIndex=new Map(all.map(c=>[
    c.id,norm([c.term,c.englishTerm,c.definition,c.deepDefinition,c.referenceDefinition,c.example,c.category,
      ...c.related.map(id=>{const related=conceptById.get(id);return related?related.term:"";})
    ].join(" "))
  ]));
  updateCategories();
}
function loadPrivateCatalog(){
  const map=new Map(registry.listConcepts(workspaceId).map(c=>[c.id,c]));
  for(const c of local.overrides){
    const published=map.get(c.id);
    let merged=withPublicDefaults(c,published);
    if(workspaceId==="olfato"&&published?.englishTerm){
      // Translate the previous published label on display only; do not overwrite a custom owner label.
      merged={...merged,englishTerm:published.englishTerm,term:norm(c.term)===norm(published.englishTerm)?published.term:merged.term};
    }
    map.set(c.id,merged);
  }
  concepts=[...map.values()].sort((a,b)=>collator.compare(a.term,b.term));
  activeIds=new Set(concepts.map(c=>c.id));archived=[];
  conceptById=new Map(concepts.map(c=>[c.id,c]));
  searchIndex=new Map(concepts.map(c=>[c.id,norm([c.term,c.englishTerm,c.definition,c.deepDefinition,c.referenceDefinition,c.example,c.category,...c.related.map(id=>conceptById.get(id)?.term||"")].join(" "))]));
  updateCategories();
}
function refreshWorkspaceCloud(){
  const entry=workspacePrivate.get(workspaceId);
  $("cloud-panel").hidden=workspaceId!=="python";
  $("workspace-cloud-panel").hidden=workspaceId==="python"||!entry;
  if(!entry)return;
  $("workspace-cloud-name").textContent=registry.name(workspaceId);
  $("workspace-cloud-status").textContent=entry.message||"Dados indisponíveis.";
  $("workspace-sync-now").disabled=!entry.sync?.ready();
  $("workspace-snapshot-export").disabled=!entry.original;
  $("workspace-draft-export").disabled=!entry.sync;
  $("workspace-previous-export").disabled=!entry.sync?.previous();
  $("workspace-draft-discard").hidden=!entry.sync||entry.sync.ready();
}
function renderWorkspaceMenu(){
  const root=$("workspace-list");
  root.replaceChildren();
  for(const w of registry.list()){
    if(w.archived)continue;
    const option=button(w.name,()=>{
      if(w.id!==workspaceId)openWorkspace(w.id);
      closeWorkspaceMenu(true);
    },"workspace-option");
    option.setAttribute("aria-pressed",String(w.id===workspaceId));
    root.append(option);
  }
  if(!root.children.length)root.append(el("p","Nenhum workspace disponível.","muted"));
}
function closeWorkspaceMenu(restoreFocus=false){
  $("workspace-picker").open=false;
  if(restoreFocus)$("workspace-toggle").focus({preventScroll:true});
}
function openWorkspace(id){
  if(!registry.active(id))return;
  workspaceId=id;activeCollectionId="";assessmentReviewIds=null;$("assessment-review-banner").hidden=true;activeLetter="";comparePair=[];representationFocus="";queue=[];position=0;revealed=false;
  $("navigation").hidden=false;
  $("workspace-toggle").setAttribute("aria-label","Workspace — atual: "+registry.name(id));
  $("workspace-subtitle").textContent="["+(workspaceConfig.find(w=>w.id===id)?.label||registry.name(id))+ "]";
  $("workspace-subtitle").hidden=false;
  for(const field of ["search","category","study-category","representation-search","representation-concept","compare-a","compare-b","recall-answer"])$(field).value="";
  $("study-format").value="definition";$("graph-filter").value="all";$("compare-mode").value="guided";$("compare-kind").value="";
  $("representation-heading-title").textContent=id==="python"?"Representações em código-fonte":id==="italiano"?"Representações fonéticas":id==="olfato"?"Representações da ciência olfativa":id==="filosofia"?"Representações analíticas":"Representações";
  $("python-token-legend").hidden=id!=="python";
  $("italian-phonetic-legend").hidden=id!=="italiano";
  $("olfactory-legend").hidden=id!=="olfato";
  $("archive-view").checked=false;$("selected-only").checked=false;
  for(const field of ["importance-filter","interest-filter","confidence-filter","study-importance","study-confidence","study-interest","matrix-category","matrix-interest"])$(field).value="";
  loadWorkspaceConcepts();
  $("archive-view-label").hidden=id!=="python"||!ownerMode;
  if(guestMode)$("study-mode").value="catalog";
  $("italian-study-status").hidden=id==="python"||CAN_WRITE;
  refreshWorkspaceCloud();if(ownerMode&&CAN_WRITE)clearEditor();selectMode("dictionary");renderWorkspaceMenu();
}
function bindWorkspaces(){
  document.addEventListener("click",event=>{
    if($("workspace-picker").open&&!$("workspace-picker").contains(event.target))closeWorkspaceMenu();
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&$("workspace-picker").open){event.preventDefault();closeWorkspaceMenu(true);}
  });
}
function switchToAllIfOutside(ids){
  // Concept navigation never crosses a workspace boundary.
  if(!workspaceId||!ids.every(id=>ownerMode?conceptById.has(id):registry.owns(workspaceId,id)))return false;
  const scope=collectionMembers();
  if(scope&&ids.some(id=>!scope.has(id))){
    if(!confirm("Este verbete está fora da coleção ativa. Voltar a todo o workspace?"))return false;
    activeCollectionId="";updateCollectionPicker();
  }
  return true;
}
function reactivate(c){
  if(!ownerMode||!CAN_WRITE)return;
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
let activeCollectionId="";
const K=window.LexiconCollections;
function collectionList(){return K.live(local.learning.collections,workspaceId).sort((a,b)=>collator.compare(a.name,b.name));}
function activeCollection(){return collectionList().find(c=>c.id===activeCollectionId)||null;}
function collectionMembers(c=activeCollection()){return c?K.members(c,concepts,local):null;}
function scopedConcepts(){const ids=collectionMembers();return ids?concepts.filter(c=>ids.has(c.id)):concepts;}
function scopedPairs(){const ids=collectionMembers();return curatedPairs().filter(r=>!ids||(ids.has(r.a)&&ids.has(r.b)));}
function updateCollectionPicker(){
  const select=$("collection-select"),list=collectionList();
  if(activeCollectionId&&!list.some(c=>c.id===activeCollectionId))activeCollectionId="";
  const active=activeCollection(),count=active?collectionMembers(active).size:concepts.length;
  // Avoid replacing options when only a rule's result has changed.
  const options=[["","Todo o workspace"],...list.map(c=>[c.id,c.name+" · "+(c.kind==="smart"?"Inteligente":"Manual")])];
  if(JSON.stringify([...select.options].map(o=>[o.value,o.textContent]))!==JSON.stringify(options))select.replaceChildren(...options.map(([id,label])=>new Option(label,id)));
  select.value=activeCollectionId;
  $("collection-scope").hidden=!studyView()||mode==="manage";
  $("collection-count").textContent=active?count+" conceito(s) na coleção":"";
  $("study-all-option").textContent=active?"Toda a coleção":"Todos os classificados";
  $("study-catalog-option").hidden=!guestMode||!!active;
  $("study-catalog-option").disabled=!guestMode||!!active;
  if(active&&$("study-mode").value==="catalog")$("study-mode").value="all";
}
function activateCollection(id,next=mode){
  if(id&&!collectionList().some(c=>c.id===id))return;
  activeCollectionId=id;activeLetter="";comparePair=[];representationFocus="";clearAssessmentReview(false);
  for(const field of ["search","category","study-category","representation-search","representation-concept","compare-a","compare-b","confidence-filter","importance-filter","interest-filter","study-importance","study-confidence","study-interest","matrix-category","matrix-interest"])$(field).value="";
  $("archive-view").checked=false;$("selected-only").checked=false;updateCategories();
  $("study-mode").value=id?"all":guestMode?"catalog":"all";
  selectMode(next);
}
function saveCollection(record){
  if(!CAN_WRITE||!studyView()||record.workspaceId!==workspaceId)return false;
  const before=local.learning.collections;
  const old=before.find(c=>c.id===record.id);
  const next={...record,at:Math.max(Date.now(),(old?.at||0)+1)};
  try{
    local.learning.collections=K.validate([...before.filter(c=>c.id!==record.id),next]);
    if(!persist()){local.learning.collections=before;note("Coleção não gravada. Verifique o armazenamento ou a sincronização.");return false;}
    updateCollectionPicker();return true;
  }catch(error){local.learning.collections=before;note(error.message);return false;}
}
function membershipControl(c){
  const list=collectionList().filter(x=>x.kind==="manual");
  const details=el("details",undefined,"collection-membership");
  details.append(el("summary","Coleções"+(list.some(x=>x.members.includes(c.id))?" · "+list.filter(x=>x.members.includes(c.id)).length:"")));
  if(!list.length){details.append(button("Criar coleção manual",()=>{selectMode("collections");editCollection(null,c.id); }));return details;}
  for(const item of list){
    const label=el("label",undefined,"check-line"),input=el("input");input.type="checkbox";input.checked=item.members.includes(c.id);input.disabled=!CAN_WRITE;
    input.addEventListener("change",()=>{
      const latest=collectionList().find(x=>x.id===item.id);
      if(!latest){input.checked=false;return;}
      const members=new Set(latest.members);input.checked?members.add(c.id):members.delete(c.id);
      if(saveCollection({...latest,members:[...members]})){if(activeCollectionId)selectMode(mode);else details.querySelector("summary").textContent="Coleções · "+collectionList().filter(x=>x.kind==="manual"&&x.members.includes(c.id)).length;}
      else input.checked=latest.members.includes(c.id);
    });
    label.append(input,el("span",item.name));details.append(label);
  }
  return details;
}
function renderCollections(){
  const root=$("collection-panel");root.replaceChildren();
  root.append(el("h2","Minhas coleções"),el("p","Crie conjuntos independentes das categorias originais do workspace.","muted"));
  const create=button("Nova coleção",()=>editCollection(null),"primary");create.disabled=!CAN_WRITE;root.append(create);
  const list=collectionList();
  if(!list.length){root.append(el("p","Nenhuma coleção criada neste workspace.","muted"));return;}
  for(const c of list){
    const row=el("article",undefined,"collection-item"),head=el("div",undefined,"between");
    const label=el("div");label.append(el("h3",c.name),el("p",(c.kind==="smart"?"Inteligente":"Manual")+" · "+collectionMembers(c).size+" conceitos","muted"));
    head.append(label,button(activeCollectionId===c.id?"Em uso":"Estudar",()=>activateCollection(c.id,"dictionary"),"secondary"));row.append(head);
    const members=el("details");members.append(el("summary","Ver conceitos"));
    const ids=collectionMembers(c),ul=el("ul",undefined,"collection-preview");
    for(const item of concepts.filter(x=>ids.has(x.id))){const li=el("li");li.append(button(item.term,()=>{activateCollection(c.id,"dictionary");showConcept(item.id);}));ul.append(li);}
    members.append(ul);if(!ids.size)members.append(el("p","Nenhum conceito atende ao conjunto.","muted"));row.append(members);
    if(CAN_WRITE){
      const actions=el("div",undefined,"collection-actions");actions.append(button("Editar",()=>editCollection(c)),button("Excluir",()=>{
        if(!confirm("Excluir a coleção "+c.name+"? Os conceitos e o progresso não serão apagados."))return;
        const wasActive=activeCollectionId===c.id;if(saveCollection({id:c.id,workspaceId,deleted:true})){if(wasActive)activateCollection("","collections");else renderCollections();}
      }));row.append(actions);
    }
    root.append(row);
  }
}
function editCollection(existing=null,seedId=""){
  if(!CAN_WRITE||!studyView())return;
  const root=$("collection-panel");root.replaceChildren();
  const targetWorkspace=workspaceId;
  root.append(el("h2",existing?"Editar coleção":"Nova coleção"));
  const name=el("input");name.type="text";name.maxLength=100;name.value=existing?.name||"";name.placeholder="Nome da coleção";name.setAttribute("aria-label","Nome da coleção");
  const kind=el("select");kind.append(new Option("Manual","manual"),new Option("Inteligente","smart"));kind.value=existing?.kind||"manual";kind.disabled=!!existing;
  const field=(label,input)=>{const wrap=el("label",undefined,"collection-field");wrap.append(el("span",label),input);return wrap;};
  root.append(field("Nome",name),field("Modalidade",kind));
  const ids=new Set(existing?.members||[]);if(seedId)ids.add(seedId);
  const manual=el("div"),search=el("input"),list=el("div",undefined,"collection-checklist"),counter=el("p",undefined,"muted");search.type="search";search.placeholder="Buscar conceitos";search.setAttribute("aria-label","Buscar conceitos para a coleção");
  function drawMembers(){
    const q=norm(search.value.trim());list.replaceChildren();
    for(const c of concepts.filter(c=>!q||norm(c.term+" "+c.category).includes(q))){
      const line=el("label",undefined,"check-line"),input=el("input");input.type="checkbox";input.checked=ids.has(c.id);
      input.addEventListener("change",()=>{input.checked?ids.add(c.id):ids.delete(c.id);counter.textContent=ids.size+" selecionado(s)";});
      line.append(input,el("span",c.term));list.append(line);
    }
    counter.textContent=ids.size+" selecionado(s)";
  }
  search.addEventListener("input",drawMembers);manual.append(search,counter,list);drawMembers();
  const smart=el("div",undefined,"collection-rules"),fields={};
  const choices=(key,label,options)=>{
    const select=el("select");select.append(new Option("Sem restrição",""),...options.map(([v,t])=>new Option(t,String(v))));
    select.value=String(existing?.rules?.[key]??"");fields[key]=select;smart.append(field(label,select));
  };
  smart.append(el("p","Todos os critérios escolhidos devem ser atendidos ao mesmo tempo. Os níveis 0 significam não classificado/avaliado.","muted"));
  choices("importanceMin","Importância mínima",[1,2,3,4,5].map(n=>[n,IMPORTANCE_LABELS[n]]));
  choices("confidenceMax","Confiança máxima",[0,1,2,3,4,5].map(n=>[n,n+" · "+CONFIDENCE_LABELS[n]]));
  choices("interestMin","Interesse mínimo",[1,2,3,4,5].map(n=>[n,n+" · "+INTEREST_LABELS[n]]));
  const errors=el("input");errors.type="number";errors.min="1";errors.max="1000000";errors.step="1";errors.placeholder="Sem restrição";errors.value=existing?.rules?.errorsMin??"";fields.errorsMin=errors;smart.append(field("Erros acumulados (mínimo)",errors));
  const dueOnly=el("input");dueOnly.type="checkbox";dueOnly.checked=!!existing?.rules?.dueOnly;const dueLabel=el("label",undefined,"check-line");dueLabel.append(dueOnly,el("span","Somente revisões pendentes ou ainda não estudados"));smart.append(dueLabel);
  choices("category","Categoria",[...new Set(concepts.map(c=>c.category))].sort(collator.compare).map(c=>[c,c]));
  const preview=el("p",undefined,"muted");smart.append(preview);
  function readRules(){const r={};for(const [k,v] of Object.entries(fields))if(v.value!=="")r[k]=k==="category"?v.value:Number(v.value);if(dueOnly.checked)r.dueOnly=true;return r;}
  function refresh(){manual.hidden=kind.value!=="manual";smart.hidden=kind.value!=="smart";const r=readRules();preview.textContent=Object.keys(r).length?K.members({kind:"smart",rules:r},concepts,local).size+" conceitos atendem às regras":"Escolha ao menos uma regra.";}
  kind.addEventListener("change",refresh);smart.addEventListener("input",refresh);smart.addEventListener("change",refresh);
  root.append(manual,smart);refresh();
  const actions=el("div",undefined,"collection-actions");
  actions.append(button("Salvar coleção",()=>{
    if(workspaceId!==targetWorkspace)return;
    const record={id:existing?.id||K.newId(),workspaceId,name:name.value,kind:kind.value,...(kind.value==="manual"?{members:[...ids]}:{rules:readRules()})};
    if(!name.value.trim()){note("Dê um nome à coleção.");name.focus();return;}
    if(saveCollection(record)){renderCollections();note("Coleção salva.");}
  },"primary"),button("Cancelar",renderCollections,"secondary"));root.append(actions);name.focus();
}

function selectMode(next) {
  if(!workspaceId)return;
  if(next==="manage"&&(!ownerMode||!CAN_WRITE))return;
  if(!studyView()&&next!=="dictionary"&&next!=="flashcards"&&next!=="graph"&&next!=="compare"&&next!=="representations")return;
  if(mode==="flashcards"&&next!=="flashcards")clearAssessmentReview(false);
  mode=next;updateCollectionPicker();
  for(const id of ["collections","dictionary","flashcards","graph","compare","representations","matrix","evolution","assessment","manage"])$(id).hidden=id!==next;
  document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===next)));
  if(next==="collections")renderCollections();
  if(next==="dictionary")renderDictionary();
  if(next==="flashcards")resetQueue();
  if(next==="matrix")renderMatrix();
  if(next==="compare")renderCompare();
  if(next==="representations")renderRepresentations();
  if(next==="evolution")renderEvolution();
  if(next==="assessment"&&assessment)assessment.render();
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
  const collection = activeCollection()?scopedConcepts():$("archive-view").checked ? archived : concepts;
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
  const count=activeCollection()?scopedConcepts().length:concepts.filter(c=>importanceFor(c.id)>0).length;
  $("selected-count").textContent=count+" conceito"+(count===1?"":"s")+" ativo"+(count===1?"":"s")+" nos flashcards";
  $("archive-count").textContent=archived.length+" no acervo anterior";
  $("archive-note").hidden=!$("archive-view").checked;
  stats();
}
function renderDictionary(focusLetter=false){
  updateCollectionPicker();
  const available=dictionaryMatches();
  const groups=new Map();
  for(const c of available){const letter=initialLetter(c);groups.set(letter,(groups.get(letter)||0)+1);}
  if(activeLetter&&!groups.has(activeLetter))activeLetter="";
  const searching=!!$("search").value.trim();
  const matches=activeLetter?available.filter(c=>initialLetter(c)===activeLetter):searching||activeCollection()?available:[];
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
    if(CAN_WRITE&&ownerMode&&!activeIds.has(c.id))actions.append(button("Reativar",()=>reactivate(c)));
    if(CAN_WRITE&&ownerMode)actions.append(button("Editar",()=>openEditor(c)));
    if(studyView()&&activeIds.has(c.id))actions.append(membershipControl(c));
    if(workspaceId==="italiano"&&phoneticMetadata.has(c.id))actions.append(button("Ver fonética",()=>openRepresentation(c.id)));
    else if(workspaceId==="olfato"&&olfactoryMetadata.has(c.id))actions.append(button("Ver representação",()=>openRepresentation(c.id)));
    else if(workspaceId==="filosofia"&&philosophyMetadata.has(c.id))actions.append(button("Ver representação",()=>openRepresentation(c.id)));
    else if(workspaceId==="python"&&window.LexiconRepresentations?.get(c.id)&&activeIds.has(c.id))actions.append(button("Ver código",()=>openRepresentation(c.id)));
    head.append(title,actions);
    article.append(head,el("p",L.questionText(c)||"Definição pendente",c.definition?"":"pending"));
    const layers=definitionLayers(c);if(layers)article.append(layers);
    if(c.example)article.append(el("p",c.example,"example"));
    article.append(el("span",c.category,"category"));
    if(studyView()){
    article.append(importanceControl(c,()=>{updateSelectionCount();if(activeCollection()?.kind==="smart"||$("importance-filter").value!==""||$("selected-only").checked){renderDictionary();$("importance-filter").focus();}}));
    article.append(interestControl(c,()=>{if(activeCollection()?.kind==="smart"||$("interest-filter").value!==""){renderDictionary();$("interest-filter").focus();}}));
    article.append(personalNote(c));
    article.append(confidenceControl(c,()=>{if(activeCollection()?.kind==="smart"||$("confidence-filter").value!==""){renderDictionary();$("confidence-filter").focus();}}));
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
  if($("notice").textContent.startsWith("Lexicon: Spread syntax requires"))note("");
}
// Private learning records are separate from the public vocabulary.
function personalNote(c){
  const root=el("details",undefined,"personal-note");
  root.append(el("summary","Minha compreensão"));
  const field=el("textarea");field.rows=4;field.maxLength=4000;field.value=L.latest(local.learning,c.id);field.setAttribute("aria-label","Minha compreensão de "+c.term);
  const status=el("p",undefined,"muted");status.setAttribute("role","status");
  const history=el("details",undefined,"note-history");
  function showHistory(){
    const rows=[...L.notesFor(local.learning,c.id)].sort((a,b)=>b.at-a.at);
    history.replaceChildren(el("summary","Histórico de formulações ("+rows.length+")"));
    for(const r of rows){const record=el("div",undefined,"note-version");record.append(el("small",new Date(r.at).toLocaleString("pt-BR"),"muted"),el("p",r.text||"(Formulação removida)"));history.append(record);}
    history.hidden=!rows.length;
  }
  const save=button("Registrar compreensão",()=>{
    if(!studyView()||!CAN_WRITE)return;
    const value=field.value.trim();if(value.length>4000){status.textContent="Limite de 4.000 caracteres.";return;}
    if(value===L.latest(local.learning,c.id)){status.textContent="Nenhuma alteração para registrar.";return;}
    if(L.addNote(local.learning,c.id,value)){const ok=persist();status.textContent=ok?"Formulação salva.":"Não foi possível confirmar o salvamento. Exporte um backup.";showHistory();}
  },"secondary");
  field.readOnly=!CAN_WRITE;root.append(field);if(CAN_WRITE)root.append(save,status);root.append(history);showHistory();return root;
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
function renderItalianRepresentations(){
  const root=$("representation-result"),field=$("representation-concept");
  const q=norm($("representation-search").value.trim()),list=scopedConcepts().filter(c=>!q||norm(c.term+" "+c.definition+" "+c.category).includes(q));
  const selected=field.value||representationFocus;
  field.replaceChildren(...list.map(c=>new Option(c.term,c.id)));
  const id=list.some(c=>c.id===selected)?selected:list[0]?.id||"";
  field.value=id;field.disabled=!id;representationFocus=id;
  $("representation-count").textContent=list.length+" verbetes nesta seleção";
  root.replaceChildren();
  const c=conceptById.get(id),meta=phoneticMetadata.get(id);
  if(!c||!meta){root.append(el("p","Nenhum verbete encontrado.","muted"));return;}
  const head=el("div",undefined,"representation-heading");head.append(el("h3",c.term),button("Abrir verbete",()=>showConcept(id)));root.append(head);
  root.append(el("p","["+meta.ipa+"]","italian-ipa"),el("p","Transcrição ampla preliminar · italiano de referência","muted"),el("p",c.definition),el("p",c.example,"example"));
  if(meta.contrast)root.append(el("p",meta.contrast,"muted"));
  const link=el("a","Consultar pronúncia no DOP (RAI)");link.href="https://www.dizionario.rai.it/";link.target="_blank";link.rel="noopener noreferrer";root.append(link);
}
function renderOlfactoryRepresentations(){
  const root=$("representation-result"),field=$("representation-concept");
  const q=norm($("representation-search").value.trim());
  const list=scopedConcepts().filter(c=>!q||norm(c.term+" "+c.definition+" "+c.category).includes(q));
  const selected=field.value||representationFocus;
  field.replaceChildren(...list.map(c=>new Option(c.term,c.id)));
  const id=list.some(c=>c.id===selected)?selected:list[0]?.id||"";
  field.value=id;field.disabled=!id;representationFocus=id;
  $("representation-count").textContent=list.length+" conceitos nesta seleção";
  root.replaceChildren();
  const c=conceptById.get(id),meta=olfactoryMetadata.get(id);
  if(!c){root.append(el("p","Nenhum conceito encontrado.","muted"));return;}
  const head=el("div",undefined,"representation-heading");head.append(el("h3",c.term),button("Abrir verbete",()=>showConcept(id)));root.append(head);
  root.append(el("p",c.definition));
  if(!meta){root.append(el("p","Representação ainda não cadastrada.","muted"));return;}
  const model=el("article",undefined,"representation-example");
  model.append(el("h4",meta.type),el("pre",meta.model,"olfactory-model"),el("p",c.deepDefinition));
  root.append(model);
  const links=c.related.map(x=>conceptById.get(x)).filter(Boolean);
  if(links.length){const line=el("div",undefined,"related");line.append(el("span","Conceitos relacionados:","muted"));for(const related of links)line.append(button(related.term,()=>showConcept(related.id)));root.append(line);}
  const source=sourceLine(c.referenceSource||c.deepSource);if(source)root.append(source);
}
function renderPhilosophyRepresentations(){
  const root=$("representation-result"),field=$("representation-concept");
  const q=norm($("representation-search").value.trim());
  const list=scopedConcepts().filter(c=>!q||norm(c.term+" "+c.definition+" "+c.category).includes(q));
  const selected=field.value||representationFocus;
  field.replaceChildren(...list.map(c=>new Option(c.term,c.id)));
  const id=list.some(c=>c.id===selected)?selected:list[0]?.id||"";
  field.value=id;field.disabled=!id;representationFocus=id;
  $("representation-count").textContent=list.length+" conceitos nesta seleção";
  root.replaceChildren();
  const c=conceptById.get(id),meta=philosophyMetadata.get(id);
  if(!c){root.append(el("p","Nenhum conceito encontrado.","muted"));return;}
  const head=el("div",undefined,"representation-heading");
  head.append(el("h3",c.term),button("Abrir verbete",()=>showConcept(id)));root.append(head,el("p",c.definition));
  if(!meta){root.append(el("p","Representação ainda não cadastrada.","muted"));return;}
  for(const item of meta.representations){
    const panel=el("article",undefined,"representation-example");
    panel.append(el("h4",item.title),el("p",item.text));root.append(panel);
  }
  const source=sourceLine(c.deepSource);if(source)root.append(source);
}
function renderRepresentations(){
  if(workspaceId==="filosofia"){renderPhilosophyRepresentations();return;}
  if(workspaceId==="olfato"){renderOlfactoryRepresentations();return;}
  if(workspaceId==="italiano"){renderItalianRepresentations();return;}
  const data=window.LexiconRepresentations,root=$("representation-result"),field=$("representation-concept");
  if(!data){root.replaceChildren(el("p","Não foi possível carregar representations.js. Confira os arquivos da atualização.","muted"));return;}
  const q=norm($("representation-search").value.trim());
  const list=scopedConcepts().filter(c=>!q||norm(c.term+" "+c.id+" "+c.category).includes(q));
  const selected=field.value||representationFocus;
  field.replaceChildren(...list.map(c=>new Option(c.term+(data.get(c.id)?"":" (sem exemplos)"),c.id)));
  const id=list.some(c=>c.id===selected)?selected:list.find(c=>c.id==="parameter")?.id||list[0]?.id||"";
  field.value=id;field.disabled=!id;representationFocus=id;
  const covered=scopedConcepts().filter(c=>data.get(c.id)).length;
  $("representation-count").textContent=covered+" conceitos ativos com exemplos · "+list.length+" nesta seleção";
  root.replaceChildren();
  const c=conceptById.get(id);if(!c){root.append(el("p","Nenhum conceito encontrado.","muted"));return;}
  const items=data.get(id);
  const head=el("div",undefined,"representation-heading");
  head.append(el("h3",c.term),button("Abrir verbete",()=>showConcept(id)));root.append(head);
  if(!items){root.append(el("p","Este conceito ainda não tem representações curadas.","muted"));return;}
  root.append(el("p",L.questionText(c)||"Definição pendente."));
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
  if(!ownerMode)registry.assertPair(workspaceId,a,b);
  comparePair=[a,b];
  $("compare-a").value="";$("compare-b").value="";
  $("compare-mode").value=C.find(a,b)?"guided":"free";
  $("compare-kind").value="";
  selectMode("compare");
}
let comparePair=[];
function comparisonSources(r){
  const p=el("div",undefined,"comparison-sources");
  p.append(el("span",workspaceId==="italiano"?"Referência lexical · ":workspaceId==="olfato"?"Referência científica · ":workspaceId==="filosofia"?"Referência filosófica · ":"Documentação oficial do Python · ","muted"),sourceLine(r.source));
  if(r.extraSource)p.append(sourceLine(r.extraSource));
  return p;
}
function renderCompare(){
  const a=$("compare-a"),b=$("compare-b"),result=$("compare-result"),suggestions=$("compare-suggestions"),catalog=$("compare-catalog");
  const guided=$("compare-mode").value!=="free",kind=$("compare-kind").value;
  $("compare-kind-wrap").hidden=!guided;
  let x=a.value||comparePair[0]||"parameter",y=b.value||comparePair[1]||"function-argument";
  const list=scopedConcepts();a.replaceChildren(...list.map(c=>new Option(c.term,c.id)));
  if(!list.some(c=>c.id===x))x=list[0]?.id||"";
  const rows=scopedPairs().filter(r=>!guided||!kind||r.kind===kind);
  const matches=rows.filter(r=>r.a===x||r.b===x);
  const options=guided?matches.map(r=>conceptById.get(C.other(r,x))):list.filter(c=>c.id!==x);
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
    box.append(el("h2",c.term),el("p",r?(c.id===r.a?r.aText:r.bText):L.questionText(c)||"Definição pendente."));
    if(r){const def=el("details",undefined,"definition-layer");def.append(el("summary","Consultar definição do verbete"),el("p",L.questionText(c)||"Definição pendente."));const layers=definitionLayers(c);if(layers)def.append(layers);box.append(def);}
    else{const layers=definitionLayers(c);if(layers)box.append(layers);if(c.example)box.append(el("p",c.example,"example"));}
    box.append(button("Abrir verbete",()=>showConcept(c.id)));
    row.append(box);
  }
  result.append(row);
  const panel=el("div",undefined,"comparison-distinction");
  if(r){
    panel.append(el("h3","O que têm em comum"),el("p",r.common),el("h3","Como se distinguem e se relacionam"),el("p",r.relation),comparisonSources(r));
    if(studyView())panel.append(personalNote({id:C.key(r),term:C.title(r,conceptById)}));
  }else{
    panel.append(el("h3","Comparação livre"),el("p","Este par ainda não possui comparação curada. As definições são exibidas lado a lado, sem inferir uma relação entre elas.","muted"));
    const links=[];
    for(const [from,to] of [[first,second],[second,first]]){
      if(!from.related.includes(to.id))continue;
      const manual=studyView()?local.learning.types[from.id+"|"+to.id]?.type:undefined;
      const type=window.LexiconGraph?.annotation(from.id,to.id,manual)?.type;
      links.push(from.term+" → "+to.term+" · "+(type?L.TYPES[type]:"Associação não classificada"));
    }
    if(links.length){panel.append(el("h3","Conexões cadastradas na rede"));for(const link of links)panel.append(el("p",link));}
  }
  result.append(panel);
}
function weekStart(at){const d=new Date(at);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime();}
function renderEvolution(){
  if(!studyView())return;
  const scope=collectionMembers(),ids=scopedConcepts(),match=id=>!scope||scope.has(id)||(()=>{const p=C.byKey(id);return p&&scope.has(p.a)&&scope.has(p.b);})();
  const all=local.learning,state=scope?{...all,reviews:all.reviews.filter(r=>match(r.id)),ratings:all.ratings.filter(r=>scope.has(r.id)),notes:Object.fromEntries(Object.entries(all.notes).filter(([id])=>match(id)))}:all,summary=$("evolution-summary"),chart=$("evolution-chart"),cal=$("evolution-calibration"),ratings=$("evolution-ratings");
  summary.replaceChildren();chart.replaceChildren();cal.replaceChildren();ratings.replaceChildren();
  const total=state.reviews.length,good=state.reviews.filter(e=>e.grade==="good").length;
  for(const [value,label] of [[total,"Revisões registradas"],[total?Math.round(good/total*100)+"%":"—","Lembrei (autoavaliação)"],[ids.filter(c=>confidenceFor(c.id)===5).length,"Confiança 5 atual"],[Object.keys(state.notes).filter(id=>L.latest(state,id)).length,"Compreensões pessoais"]]){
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
  let mastered=ids.filter(c=>confidenceFor(c.id)===5).length;
  const masteryRows=[];
  for(const w of masterWeeks){masteryRows.push({w,count:mastered});mastered-=changesByWeek.get(w);}
  if(!masteryRows.length)mastery.append(el("p","A evolução de confiança começará com sua próxima alteração de nível.","muted"));
  else for(const {w,count} of masteryRows.slice(0,12).reverse()){
    const row=el("div",undefined,"evolution-row"),track=el("div",undefined,"evolution-track"),bar=el("span",undefined,"review-bar good");
    bar.style.width=Math.max(0,Math.min(100,count/Math.max(1,ids.length)*100))+"%";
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
function clearAssessmentReview(reset=true){
  if(!assessmentReviewIds)return;
  assessmentReviewIds=null;$("assessment-review-banner").hidden=true;
  if(reset)resetQueue();
}
function reviewAssessmentErrors(ids){
  const scope=collectionMembers();const valid=new Set(ids.filter(id=>activeIds.has(id)&&(!scope||scope.has(id))));
  if(!valid.size){note("Nenhum dos conceitos da avaliação está ativo neste workspace.");return;}
  assessmentReviewIds=valid;
  for(const id of ["study-category","study-importance","study-confidence","study-interest"])$(id).value="";
  $("study-mode").value="all";$("study-order").value="manual";$("study-format").value="inverse";
  $("assessment-review-banner").hidden=false;
  selectMode("flashcards");
}
function studyConcepts(){
  if(assessmentReviewIds)return scopedConcepts().filter(c=>assessmentReviewIds.has(c.id));
  const cat=$("study-category").value;if(!studyView())return scopedConcepts().filter(c=>!cat||c.category===cat);
  const imp=$("study-importance").value,conf=$("study-confidence").value,interest=$("study-interest").value;
  const entire=!!activeCollection()||guestMode&&$("study-mode").value==="catalog";
  return scopedConcepts().filter(c=>(entire||importanceFor(c.id)>0)&&(!cat||c.category===cat)&&(!imp||importanceFor(c.id)===Number(imp))&&(!conf||confidenceFor(c.id)===Number(conf))&&(!interest||interestFor(c.id)===Number(interest)));
}
function studyCards(){
  const list=studyConcepts(),format=studyFormat();
  if(format!=="relational"&&format!=="differential")return list;
  const eligible=new Map(list.map(c=>[c.id,c]));
  return scopedPairs().filter(r=>format==="relational"||["differential","opposition"].includes(r.kind))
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
function matrixConcepts(){const cat=$("matrix-category").value,interest=$("matrix-interest").value;return scopedConcepts().filter(c=>(!cat||c.category===cat)&&(!interest||interestFor(c.id)===Number(interest)));}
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
  queue=applyStudyOrder(list.filter(c=>$("study-mode").value!=="due"||due(c)));
  if(shuffle)for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]];}
  position=0;revealed=false;resetRecall();renderCard();
}
function cardRatingChanged(c){
  updateCollectionPicker();
  if(activeCollection()?.kind==="smart"){
    const keep=new Set(studyCards().map(reviewId));
    const key=reviewId(c),prev=position;
    queue=queue.filter(x=>keep.has(reviewId(x)));
    const index=queue.findIndex(x=>reviewId(x)===key);
    if(index>=0){position=index;renderCard();}
    else{position=Math.min(prev,Math.max(0,queue.length-1));revealed=false;resetRecall();renderCard();}
    return;
  }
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
  updateCollectionPicker();stats();
  const c=queue[position];
  $("recall-panel").hidden=!c;
  $("card").hidden=!c;$("empty").hidden=!!c;$("restart").hidden=!!c;
  $("card").setAttribute("aria-expanded",String(!!c&&revealed));
  $("card").setAttribute("aria-controls","card-layers");
  $("card-layers").hidden=!c||!revealed;$("card-layers").replaceChildren();
  if(c&&revealed){const layers=definitionLayers(c,true);if(layers)$("card-layers").append(layers);if(CAN_WRITE&&ownerMode&&(!c.definition||!c.deepDefinition||!c.referenceDefinition))$("card-layers").append(button("Editar explicações",()=>openEditor(c)));const items=c.related.map(id=>conceptById.get(id)).filter(Boolean);if(items.length){const row=el("div",undefined,"related");row.append(el("span","Conceitos relacionados:","muted"));for(const item of items)row.append(button(item.term,()=>showConcept(item.id)));$("card-layers").append(row);}}
  const showRatings=!!c&&studyView()&&(revealed||studyFormat()!=="inverse");
  $("card-importance").hidden=!showRatings;$("card-importance").replaceChildren();if(showRatings)$("card-importance").append(importanceControl(c,()=>cardRatingChanged(c)));
  $("card-interest").hidden=!showRatings;$("card-interest").replaceChildren();if(showRatings)$("card-interest").append(interestControl(c,()=>cardRatingChanged(c)));
  $("card-confidence").hidden=!showRatings;$("card-confidence").replaceChildren();
  if(showRatings)$("card-confidence").append(confidenceControl(c,()=>cardRatingChanged(c)));
  $("grades").hidden=!CAN_WRITE||!studyView()||!c||!revealed||(!c.definition&&!c.comparison);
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
    if(studyView())$("card-importance").prepend(el("p","Classificações do verbete "+c.term+" · revisão registrada para o par.","muted"));
    if(revealed){
      $("card-layers").prepend(comparisonSources(c.comparison));
      $("card-layers").append(button("Abrir comparação completa",()=>openComparison(c.comparison.a,c.comparison.b)));
      const other=conceptById.get(C.other(c.comparison,c.id)),detail=el("details",undefined,"definition-layer");
      if(other){detail.append(el("summary","Consultar explicações de "+other.term),el("p",readableDefinition(other.definition)||"Definição pendente."));const layers=definitionLayers(other,true);if(layers)detail.append(layers);$("card-layers").append(detail);}
      if(studyView())$("card-layers").append(personalNote({id:reviewId(c),term:C.title(c.comparison,conceptById)}));
    }
  }else if(revealed&&studyView())$("card-layers").append(personalNote(c));
  const format=n=>n+" "+(n===1?"dia":"dias");
  $("hard-delay").textContent=format(delayFor("hard",reviewId(c)));
  $("good-delay").textContent=format(delayFor("good",reviewId(c)));
}
function move(delta){const next=position+delta;if(next>=0&&next<queue.length){position=next;revealed=false;resetRecall();renderCard();}}
function grade(value){
  if(!studyView()||!CAN_WRITE||!Object.hasOwn(L.GRADE,value))return;
  const c=queue[position];if(!c||!revealed||(!c.definition&&!c.comparison))return;
  const interval=delayFor(value,reviewId(c));
  local.progress[reviewId(c)]={interval,due:Date.now()+interval*DAY};
  L.recordReview(local.learning,reviewId(c),value,studyFormat(),confidenceFor(c.id),importanceFor(c.id),interestFor(c.id));
  persist();
  queue.splice(position,1);if(activeCollection()){const keep=new Set(studyCards().map(reviewId));queue=queue.filter(c=>keep.has(reviewId(c)));}position=Math.min(position,Math.max(0,queue.length-1));revealed=false;resetRecall();renderCard();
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
  $("editor").reset();if(workspaceId!=="python")$("edit-category").value="Geral";$("edit-id").value="";$("save").textContent="Adicionar conceito";relationOptions();
}
function openEditor(c){
  if(!ownerMode||!CAN_WRITE)return;
  selectMode("manage");$("edit-id").value=c.id;$("term").value=c.term;$("definition").value=c.definition;$("deep-definition").value=c.deepDefinition;$("reference-definition").value=c.referenceDefinition;$("deep-source").value=c.deepSource;$("reference-source").value=c.referenceSource;$("example").value=c.example;$("edit-category").value=c.category;
  relationOptions(c.related,c.id);$("save").textContent="Salvar alterações";$("term").focus();
}
function nextId(term){const root=(workspaceId==="python"?"":(workspaceConfig.find(w=>w.id===workspaceId)?.idPrefix||workspaceId+"-"))+slug(term);let id=root,i=2;while(conceptById.has(id))id=root+"-"+i++;return id;}
function saveEditor(event){
  event.preventDefault();
  if(!ownerMode||!CAN_WRITE)return;
  const term=$("term").value.trim(),definition=$("definition").value.trim(),category=$("edit-category").value.trim();
  if(!term||!category){note("Preencha termo e categoria.");return;}
  const id=$("edit-id").value||nextId(term);
  if(workspaceId!=="python"&&!scopedId(workspaceId,id,false)){note("ID fora do workspace atual.");return;}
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
  if(!ownerMode||!CAN_WRITE)return;
  const targetWorkspace=workspaceId;
  const file=$("import-file").files[0];if(!file){note("Selecione um arquivo JSON.");return;}
  try{
    const parsed=JSON.parse(await file.text());
    if(!ownerMode||!CAN_WRITE||workspaceId!==targetWorkspace)return;
    if(parsed.workspaceId&&parsed.workspaceId!==targetWorkspace)throw Error("Backup de outro workspace.");
    const incoming=validate(Array.isArray(parsed)?parsed:parsed.concepts);
    const progress=Array.isArray(parsed)?{}:validateProgress(parsed.progress||{});
    const selected=Array.isArray(parsed)?null:parsed.selected===undefined?null:validateSelection(parsed.selected);
    const confidence=Array.isArray(parsed)||parsed.confidence===undefined?null:validateConfidence(parsed.confidence);
    const importance=Array.isArray(parsed)||parsed.importance===undefined?null:validateConfidence(parsed.importance);
    const interest=Array.isArray(parsed)||parsed.interest===undefined?null:validateConfidence(parsed.interest);
    const learning=Array.isArray(parsed)||parsed.learning===undefined?null:L.validate(parsed.learning);
    if(learning){validateAssessmentScope(targetWorkspace,learning.assessments);K.assertScope(learning.collections,targetWorkspace,x=>{if(targetWorkspace!=="python"&&!scopedId(targetWorkspace,x,false))throw Error("Coleção de outro workspace.");});}
    if(targetWorkspace!=="python")validateScopedState(targetWorkspace,{...blankLocal(),overrides:incoming,progress,selected:selected||[],confidence:confidence||{},importance:importance||{},interest:interest||{},learning:learning||L.blank()});
    const ids=new Set(incoming.map(c=>c.id));
    if(!confirm(`Importar ${incoming.length} conceitos para ${registry.name(targetWorkspace)}? Os mesmos IDs serão atualizados e sincronizados.`))return;
    if(!ownerMode||!CAN_WRITE||workspaceId!==targetWorkspace)return;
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
  "dictionary", "flashcards", "matrix", "manage", "search", "category", "collections", "collection-panel", "collection-scope", "collection-select", "collection-count", "study-all-option",
  "guest-panel", "guest-status", "guest-export", "guest-file", "guest-import", "study-catalog-option",
  "assessment","assessment-content","assessment-review-banner","assessment-review-end",
  "workspace-subtitle", "olfactory-legend", "workspace-cloud-panel", "workspace-cloud-name", "workspace-cloud-status", "workspace-sync-now", "workspace-snapshot-export", "workspace-draft-export", "workspace-previous-export", "workspace-draft-discard", "workspace-snapshot-reload", "italian-study-status", "archive-view-label", "workspace-picker", "workspace-toggle", "workspace-list", "workspace-current-name", "representation-heading-title", "python-token-legend",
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
  on("collection-select","change",()=>activateCollection($("collection-select").value));
  document.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => {
    try { selectMode(b.dataset.mode); } catch (error) { reportError(error); }
  }));
  for (const id of ["selected-only", "confidence-filter", "importance-filter", "interest-filter", "category"]) {
    on(id, "change", renderDictionary);
  }
  on("matrix-category", "change", renderMatrix);
  on("matrix-interest", "change", renderMatrix);
  for (const id of ["study-importance", "study-confidence", "study-interest", "study-order", "study-category", "study-mode"]) {
    on(id, "change", () => {if(id!=="study-order")clearAssessmentReview(false);resetQueue();});
  }
  on("archive-view","change",()=>{
    if($("archive-view").checked&&activeCollectionId){activeCollectionId="";updateCollectionPicker();}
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
  on("assessment-review-end","click",()=>clearAssessmentReview());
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
  if(!cloud&&![...workspacePrivate.values()].some(x=>x.sync))return;
  on("editor", "submit", saveEditor);
  on("cancel-edit", "click",()=>{if(ownerMode&&CAN_WRITE)clearEditor();});
  on("export-concepts", "click", () => {if(ownerMode)download("concepts.json", concepts);});
  on("export-backup", "click", () => {if(ownerMode)download("lexicon-backup.json",backupCloudState(local));});
  on("import", "click", importFile);
  on("reset-overrides", "click", () => {
    if(!ownerMode||!CAN_WRITE)return;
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
function backupCloudState(value) {
  const data = validateCloudState(value);
  const merged = new Map((workspaceId==="python"?archiveBase:[]).map(c => [c.id,c]));
  (workspaceId==="python"?base:registry.listConcepts(workspaceId)).forEach(c=>merged.set(c.id,c));
  data.overrides.forEach(c => merged.set(c.id,withPublicDefaults(c,merged.get(c.id))));
  return {
    ...(workspaceId!=="python"?{workspaceId}:{}),
    concepts:Array.from(merged.values()).sort((a,b)=>collator.compare(a.term,b.term)),
    progress:data.progress, selected:data.selected,
    confidence:data.confidence, importance:data.importance, interest:data.interest, learning:data.learning
  };
}
function scopedId(id,value,allowComparison=true){
  const prefix=workspaceConfig.find(w=>w.id===id)?.idPrefix;
  if(!prefix||typeof value!=="string")return false;
  if(value.startsWith(prefix)&&/^[a-z0-9-]+$/.test(value))return true;
  if(allowComparison){const p=C.byKey(value);return !!p&&[p.a,p.b].every(x=>scopedId(id,x,false));}
  return false;
}
function validateAssessmentScope(id,tests){
  for(const t of tests){
    if(t.workspaceId!==id)throw Error("Avaliação de outro workspace.");
    if(id!=="python")for(const a of t.answers)for(const key of a.options)if(!scopedId(id,key,false))throw Error("Alternativa de outro workspace.");
  }
}
function validatePythonState(raw){
  const v=validateCloudState(raw);
  validateAssessmentScope("python",v.learning.assessments);
  K.assertScope(v.learning.collections,"python",()=>{});
  return v;
}
function validateScopedState(id,raw){
  const v=validateCloudState(raw);
  const check=(key,comparison=true)=>{if(!scopedId(id,key,comparison))throw Error("ID de outro workspace: "+key);};
  for(const c of v.overrides){check(c.id,false);c.related.forEach(x=>check(x,false));}
  for(const map of [v.confidence,v.importance,v.interest,v.progress,v.learning.notes])Object.keys(map).forEach(x=>check(x));
  v.selected.forEach(x=>check(x,false));
  for(const e of [...v.learning.reviews,...v.learning.ratings])check(e.id);
  for(const key of Object.keys(v.learning.types))key.split("|").forEach(x=>check(x,false));
  validateAssessmentScope(id,v.learning.assessments);
  K.assertScope(v.learning.collections,id,x=>check(x,false));
  return v;
}
async function setupWorkspacePrivate(w,access){
  const entry={state:null,original:null,sync:null,message:"Consultando dados…"};
  workspacePrivate.set(w.id,entry);
  const client=window.LexiconAccess.client;
  try{
    const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),10000);
    let result;
    try{result=await client.from("lexicon_workspace_data").select("workspace_id,data,schema_version,revision,updated_at").eq("user_id",access.user.id).eq("workspace_id",w.id).abortSignal(controller.signal).maybeSingle();}
    finally{clearTimeout(deadline);}
    if(result.error)throw result.error;
    if(!result.data)throw Error("Registro não encontrado. Execute "+(w.setup||"setup-italiano.sql")+" no SQL Editor.");
    if(result.data.workspace_id!==w.id)throw Error("Registro fora do escopo.");
    entry.original=JSON.parse(JSON.stringify(result.data));
    entry.sync=window.LexiconWorkspaceSync.create({
      client,ownerId:access.user.id,workspaceId:w.id,storage:window.localStorage,row:result.data,
      validate:v=>validateScopedState(w.id,v),
      status:m=>{entry.message=m;if(workspaceId===w.id)refreshWorkspaceCloud();},
      blocked:()=>{if(workspaceId===w.id){CAN_WRITE=false;$("italian-study-status").hidden=false;const b=document.querySelector('[data-mode="manage"]');if(b)b.hidden=true;if(mode==="manage")selectMode("dictionary");refreshWorkspaceCloud();}},
      onSaved:r=>{entry.original=r;if(workspaceId===w.id)refreshWorkspaceCloud();}
    });
    entry.state=validateScopedState(w.id,entry.sync.initial());
    window.addEventListener("storage",e=>{if(e.key===entry.sync.key)entry.sync.externalChange();});
    window.addEventListener("online",()=>entry.sync.schedule());
    entry.sync.schedule();
  }catch(error){entry.message="Edição indisponível: "+(error.message||"verifique o SQL");entry.state=null;}
}
function bindWorkspaceCloud(){
  const current=()=>workspacePrivate.get(workspaceId);
  $("workspace-sync-now").addEventListener("click",()=>current()?.sync?.flush());
  $("workspace-snapshot-reload").addEventListener("click",()=>location.reload());
  $("workspace-snapshot-export").addEventListener("click",()=>{const e=current();if(e?.original)download("lexicon-"+workspaceId+"-nuvem-rev-"+e.original.revision+".json",e.original);});
  $("workspace-draft-export").addEventListener("click",()=>{const e=current();if(e?.sync)download("lexicon-"+workspaceId+"-rascunho.json",e.sync.exportDraft());});
  $("workspace-previous-export").addEventListener("click",()=>{const p=current()?.sync?.previous();if(p)download("lexicon-"+workspaceId+"-revisao-anterior.json",p);});
  $("workspace-draft-discard").addEventListener("click",()=>{const e=current();if(e?.sync&&confirm("Descartar somente o rascunho deste workspace?")){try{download("lexicon-"+workspaceId+"-rascunho.json",e.sync.exportDraft());e.sync.discard();location.reload();}catch(err){note(err.message);}}});
}
async function init() {
  const missing = REQUIRED_IDS.filter(id => !$(id));
  if (missing.length) {
    throw new Error("O index.html não corresponde a esta versão do script.js. Atualize os dois arquivos. Elementos ausentes: " + missing.join(", "));
  }
  const access=window.LexiconAccess?await window.LexiconAccess.ready:{role:"reader",user:null};
  ownerMode=false;
  guestMode=access.role!=="owner";
  $("study-mode").value="all";$("study-order").value="manual";
  try {
    const response = await fetch("./catalogs/python.json", {cache: "no-cache"});
    if (!response.ok) throw new Error("HTTP " + response.status);
    base = validate(await response.json());publishedOK=true;
  } catch (error) {
    console.error("[Lexicon] catalogs/python.json:", error);
    note(location.protocol === "file:"
      ? "Abra o site pelo GitHub Pages ou por um servidor local; o navegador pode bloquear JSON local."
      : "Não foi possível carregar catalogs/python.json: " + error.message + ". Verifique o arquivo no GitHub.");
  }
  if(access.role==="owner")try {
    const response=await fetch("./catalogs/python_archived.json",{cache:"no-cache"});
    if(!response.ok)throw Error("HTTP "+response.status);
    archiveBase=validate(await response.json());archiveOK=true;
  } catch(error) {
    console.warn("[Lexicon] Acervo anterior indisponível.",error);
    note("Não foi possível carregar o acervo anterior. O dicionário ativo continua disponível; suas avaliações não foram apagadas.");
  }
  if(access.role==="owner"){
    $("snapshot-reload").addEventListener("click",()=>location.reload());
    $("snapshot-export").addEventListener("click",()=>{if(originalSnapshot)download("lexicon-copia-nuvem-rev-"+originalSnapshot.revision+".json",originalSnapshot);});
    try{
      const controller=new AbortController();
      const deadline=setTimeout(()=>controller.abort(),10000);
      let result;
      try{result=await window.LexiconAccess.client.from("lexicon_data").select("data,schema_version,revision,updated_at").eq("user_id",access.user.id).abortSignal(controller.signal).maybeSingle();}
      finally{clearTimeout(deadline);}
      if(result.error)throw result.error;
      if(!result.data)throw Error("Nenhum registro encontrado na conta.");
      const row=result.data;
      originalSnapshot=JSON.parse(JSON.stringify(row));
      $("snapshot-export").disabled=false;
      if(Number(row.schema_version)!==3||!Number.isSafeInteger(Number(row.revision))||Number(row.revision)<0)throw Error("Formato de dados não esperado. Exporte a cópia antes da migração.");
      if(!row.data||!["confidence","importance","interest","learning","overrides","progress","selected"].every(k=>owns(row.data,k)))throw Error("Registro incompleto. Exporte a cópia antes da migração.");
      privateSnapshot=validatePythonState(row.data);
      if(!publishedOK||!archiveOK)throw Error("Catálogo incompleto. A edição foi bloqueada.");
      if(!window.LexiconPythonSync)throw Error("Módulo de sincronização indisponível.");
      cloud=window.LexiconPythonSync.create({
        client:window.LexiconAccess.client,ownerId:access.user.id,storage:window.localStorage,row,
        validate:validatePythonState,status:m=>{$("cloud-status").textContent=m;},
        blocked:()=>{
          $("draft-discard").hidden=false;$("sync-now").disabled=true;
          if(workspaceId==="python"){
            CAN_WRITE=false;
            const b=document.querySelector('[data-mode="manage"]');if(b)b.hidden=true;
            if(mode==="manage")selectMode("dictionary");
          }
        },
        onSaved:r=>{originalSnapshot=r;$("previous-export").disabled=false;}
      });
      privateSnapshot=validatePythonState(cloud.initial());
      $("sync-now").disabled=!cloud.ready();$("draft-export").disabled=false;
      $("draft-discard").hidden=cloud.ready();
      $("previous-export").disabled=!cloud.previous();
      $("sync-now").addEventListener("click",()=>cloud.flush());
      $("draft-export").addEventListener("click",()=>download("lexicon-rascunho-python.json",cloud.exportDraft()));
      $("previous-export").addEventListener("click",()=>{const p=cloud.previous();if(p)download("lexicon-revisao-anterior.json",p);});
      $("draft-discard").addEventListener("click",()=>{
        if(confirm("Descartar o rascunho local? Exporte uma cópia antes. A nuvem não será alterada.")){
          try{download("lexicon-rascunho-antes-de-descartar.json",cloud.exportDraft());cloud.discard();location.reload();}
          catch(e){note(e.message);}
        }
      });
      window.addEventListener("storage",e=>{if(e.key===cloud.key)cloud.externalChange();});
      window.addEventListener("online",()=>cloud.schedule());
    }catch(error){
      CAN_WRITE=false;
      $("cloud-status").textContent="Edição indisponível: "+(error.message||"consulta indisponível");
    }
  }
  const configResponse=await fetch("./catalogs/workspaces.json",{cache:"no-cache"});
  if(!configResponse.ok)throw Error("catalogs/workspaces.json: HTTP "+configResponse.status);
  workspaceConfig=await configResponse.json();
  // The config defines catalog paths, not a cross-workspace data model.
  for(const w of workspaceConfig){
    if(w.id==="python"||!w.active||!w.catalog)continue;
    try{
      if(!/^catalogs\/[a-z0-9_-]+\.json$/.test(w.catalog))throw Error("Caminho de catálogo inválido.");
      const response=await fetch("./"+w.catalog,{cache:"no-cache"});if(!response.ok)throw Error("HTTP "+response.status);
      const raw=await response.json(),entries=validate(raw);
      catalogs.set(w.id,entries);
      if(w.id==="olfato")for(let i=0;i<entries.length;i++){
        const item=raw[i];if(typeof item.representation!=="string"||!item.representation.trim()||typeof item.representationType!=="string")throw Error("Representação olfativa ausente.");
        olfactoryMetadata.set(entries[i].id,{model:item.representation,type:item.representationType});
      }
      if(w.id==="filosofia")for(let i=0;i<entries.length;i++){
        const item=raw[i];
        if(!Array.isArray(item.representations)||item.representations.length!==3||item.representations.some(r=>!r||typeof r.title!=="string"||!r.title.trim()||typeof r.text!=="string"||!r.text.trim()))throw Error("Representações filosóficas inválidas.");
        if(!Array.isArray(item.sources)||!item.sources.length||item.sources.some(r=>!r||typeof r.label!=="string"||!r.label.trim()||!safeSource(r.url)))throw Error("Bibliografia filosófica inválida.");
        philosophyMetadata.set(entries[i].id,{representations:item.representations.map(r=>({title:r.title,text:r.text})),sources:item.sources.map(r=>({label:r.label,url:safeSource(r.url)}))});
      }
      if(w.id==="italiano")for(let i=0;i<entries.length;i++){
        const item=raw[i];if(typeof item.phonetics!=="string"||!item.phonetics.trim())throw Error("Representação fonética ausente.");
        phoneticMetadata.set(entries[i].id,{ipa:item.phonetics,contrast:item.contrast||""});
      }
    }catch(e){catalogs.delete(w.id);console.warn("Catálogo indisponível",w.id,e);note("Não foi possível carregar o catálogo "+w.name+". Confira o arquivo no GitHub.");}
  }
  mergeConcepts();
  if(access.role==="owner"){
    for(const w of workspaceConfig)if(w.id!=="python"&&w.active&&w.privateData&&catalogs.has(w.id))await setupWorkspacePrivate(w,access);
    bindWorkspaceCloud();
  }
  assessment=window.LexiconAssessment.mount({
    context:()=>({
      workspaceId,concepts:scopedConcepts(),comparisons:scopedPairs(),history:local.learning.assessments,collection:activeCollection(),
      studied:new Set([...Object.keys(local.progress),...Object.keys(local.learning.notes),...local.learning.reviews.map(x=>x.id)]),
      confidence:confidenceFor,canWrite:CAN_WRITE&&studyView(),owner:ownerMode
    }),
    complete:test=>{
      if(!CAN_WRITE||!studyView()||test.workspaceId!==workspaceId)throw Error("Sessão ou workspace alterado.");
      if(!local.learning.assessments.some(t=>t.eventId===test.eventId)){
        const validated=window.LexiconAssessment.validateHistory([test])[0];
        validateAssessmentScope(workspaceId,[validated]);
        local.learning.assessments.push(validated);
      }
      const saved=persist();updateCollectionPicker();return saved;
    },
    openConcept:showConcept,compare:openComparison,review:reviewAssessmentErrors,exportResult:t=>download("lexicon-avaliacao-"+workspaceId+".json",t)
  });
  bindEvents();
  if(guestMode)bindGuest();
  bindWorkspaces();
  if(window.LexiconGraph)graph=window.LexiconGraph.mount({
    getConcepts:scopedConcepts, isOwner:()=>studyView(),
    getConfidence:confidenceFor, getImportance:importanceFor, getInterest:interestFor,
    openConcept:showConcept, openComparison,
    getAnnotation:(from,to)=>studyView()?local.learning.types[from+"|"+to]?.type:undefined,
    setAnnotation:(from,to,type)=>{
      if(!studyView()||!CAN_WRITE||!Object.hasOwn(L.TYPES,type)||!conceptById.get(from)?.related.includes(to))return;
      local.learning.types[from+"|"+to]={type,at:Date.now()};persist();
    }
  });
  renderWorkspaceMenu();
  const preferred=workspaceConfig.find(w=>w.default&&registry.active(w.id)&&(w.id==="python"||catalogs.has(w.id)));
  const initialWorkspace=preferred?.id||(registry.active("python")?"python":registry.list().find(w=>!w.archived)?.id);
  if(initialWorkspace)openWorkspace(initialWorkspace);
  else note("Nenhum workspace disponível.");
  $("workspace").hidden=false;
  if(cloud?.ready()&&registry.active("python"))cloud.schedule();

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
