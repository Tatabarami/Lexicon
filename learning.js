/* Lexicon 10.0: private, versioned learning records and study prompts. */
(function(){
"use strict";
const MODES={definition:"Definição",inverse:"Inversa",relational:"Relacional",differential:"Diferencial",applied:"Aplicada",inferential:"Inferencial",explanatory:"Explicativa"};
const TYPES={generic:"Sem classificação",part:"Componente de",subtype:"Subcategoria de",contrast:"Contraste com",application:"Aplicação de",result:"Resultado de",prerequisite:"Pressupõe"};
const GRADE={again:"Não lembrei",hard:"Difícil",good:"Lembrei"};
const idOk=s=>typeof s==="string"&&/^[a-z0-9-]+$/.test(s);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const object=x=>x&&typeof x==="object"&&!Array.isArray(x);
const blank=()=>({notes:Object.create(null),types:Object.create(null),reviews:[],ratings:[],assessments:[],collections:[]});
function validate(value){
  if(value===undefined)return blank();
  if(!object(value)||!object(value.notes)||!object(value.types)||!Array.isArray(value.reviews)||!Array.isArray(value.ratings))throw Error("Histórico de aprendizagem inválido.");
  const out=blank(),seen=new Set();
  function event(e){return object(e)&&typeof e.eventId==="string"&&e.eventId.length>0&&e.eventId.length<160&&Number.isFinite(e.at)&&e.at>=0;}
  for(const [id,rows] of Object.entries(value.notes)){
    if(!idOk(id)||!Array.isArray(rows))throw Error("Histórico de definição pessoal inválido.");
    out.notes[id]=rows.map(e=>{
      if(!event(e)||typeof e.text!=="string"||e.text.length>4000)throw Error("Definição pessoal inválida.");
      return {eventId:e.eventId,at:e.at,text:e.text};
    });
  }
  for(const [key,e] of Object.entries(value.types)){
    const ids=key.split("|");
    if(ids.length!==2||!ids.every(idOk)||ids[0]===ids[1]||!object(e)||!has(TYPES,e.type)||!Number.isFinite(e.at)||e.at<0)throw Error("Relação semântica inválida.");
    out.types[key]={type:e.type,at:e.at};
  }
  for(const e of value.reviews){
    if(!event(e)||!idOk(e.id)||!has(GRADE,e.grade)||!has(MODES,e.mode)||![e.confidence,e.importance,e.interest].every(n=>Number.isInteger(n)&&n>=0&&n<=5))throw Error("Registro de revisão inválido.");
    if(!seen.has(e.eventId)){seen.add(e.eventId);out.reviews.push({eventId:e.eventId,at:e.at,id:e.id,grade:e.grade,mode:e.mode,confidence:e.confidence,importance:e.importance,interest:e.interest});}
  }
  seen.clear();
  for(const e of value.ratings){
    if(!event(e)||!idOk(e.id)||!["confidence","importance","interest"].includes(e.kind)||!Number.isInteger(e.level)||e.level<0||e.level>5||!Number.isInteger(e.previous)||e.previous<0||e.previous>5)throw Error("Registro de classificação inválido.");
    if(!seen.has(e.eventId)){seen.add(e.eventId);out.ratings.push({eventId:e.eventId,at:e.at,id:e.id,kind:e.kind,level:e.level,previous:e.previous});}
  }
  out.assessments=window.LexiconAssessment.validateHistory(value.assessments);
  out.collections=window.LexiconCollections.validate(value.collections);
  return out;
}
function merge(a,b){
  a=validate(a);b=validate(b);
  const unique=(x,y)=>[...new Map([...x,...y].map(e=>[e.eventId,e])).values()].sort((p,q)=>p.at-q.at||p.eventId.localeCompare(q.eventId));
  const out={notes:Object.assign(Object.create(null),a.notes),types:Object.assign(Object.create(null),a.types),reviews:unique(a.reviews,b.reviews),ratings:unique(a.ratings,b.ratings),assessments:unique(a.assessments,b.assessments),collections:window.LexiconCollections.merge(a.collections,b.collections)};
  for(const [id,rows] of Object.entries(b.notes))out.notes[id]=unique(out.notes[id]||[],rows);
  for(const [k,v] of Object.entries(b.types))if(!out.types[k]||v.at>=out.types[k].at)out.types[k]=v;
  return out;
}
function stamp(){return{at:Date.now(),eventId:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)};}
// IDs such as "constructor" must never resolve to inherited object properties.
function notesFor(state,id){
  const notes=state?.notes;
  return notes&&has(notes,id)&&Array.isArray(notes[id])?notes[id]:[];
}
function addNote(state,id,text){
  if(!idOk(id))return false;
  if(!has(state.notes,id))Object.defineProperty(state.notes,id,{value:[],enumerable:true,writable:true,configurable:true});
  const rows=state.notes[id];
  if(!Array.isArray(rows))throw Error("Histórico de definição pessoal inválido.");
  if(rows.at(-1)?.text===text)return false;
  rows.push({...stamp(),text});return true;
}
function recordRating(state,id,kind,level,previous){state.ratings.push({...stamp(),id,kind,level,previous});}
function recordReview(state,id,grade,mode,confidence,importance,interest){state.reviews.push({...stamp(),id,grade,mode,confidence,importance,interest});}
function latest(state,id){return [...notesFor(state,id)].sort((a,b)=>a.at-b.at||a.eventId.localeCompare(b.eventId)).at(-1)?.text||"";}
function priority(state,progress,id,importance,confidence,interest,now=Date.now()){
  const days=86400000, records=state.reviews.filter(e=>e.id===id).sort((a,b)=>b.at-a.at).slice(0,5);
  const weakness=records.length?records.reduce((n,e)=>n+({again:1,hard:.5,good:0}[e.grade]),0)/records.length:.5;
  const elapsed=records.length?Math.min(30,Math.max(0,(now-records[0].at)/days)):30;
  const overdue=progress?Math.min(30,Math.max(0,(now-progress.due)/days)):15;
  return importance*(6-(confidence||1))+interest*.8+weakness*12+elapsed*.15+overdue*.5;
}
function text(s){return String(s||"").replace(/^[ \t]*Relações:[^\r\n]*(?:\r?\n|$)/gmi,"").trim();}
// Remove only explicit labels or answer prefixes; preserve the semantic explanation.
function questionText(c){
  const normalize=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const aliases=[c.term,c.englishTerm,c.translation,c.category,...(String(c.term||"").match(/\([^)]*\)/g)||[]).map(s=>s.slice(1,-1)),String(c.term||"").split(" (")[0]].filter(Boolean).map(normalize);
  let value=text(c.definition);
  // Label-only lines are metadata, not the definition. An inline label may precede a real definition.
  value=value.replace(/^[ \t]*(?:Categoria|Tradução(?: em português)?|Termo em inglês):[^\r\n]*(?:\r?\n|$)/gmi,(line)=>{
    const split=line.trim().match(/^[^:]+:\s*(.*?)\s+[—–-]\s+(.+)$/);
    return split&&aliases.includes(normalize(split[1]))?split[2]+"\n":"";
  }).trim();
  for(let i=0;i<3;i++){
    const m=value.match(/^([^\n:—–]+?)\s*(?:\s+[—–-]\s+|:\s+)([\s\S]+)$/);
    if(!m||!aliases.includes(normalize(m[1])))break;
    value=m[2].trim();
  }
  return value;
}
function paired(c,map){
  return (c.related||[]).map(id=>map.get(id)).find(n=>n&&n.definition)||null;
}
function prompt(c,mode,map){
  const def=questionText(c)||"Definição ainda não cadastrada.", term=c.term;
  const pair=mode==="relational"||mode==="differential"?paired(c,map):null;
  const pairText=pair?pair.term+" — "+text(pair.definition):"Não existe uma conexão ativa com definição cadastrada.";
  switch(mode){
    case "inverse":return{question:questionText(c)||"Definição ainda não cadastrada.",answer:term,detail:"Compare sua resposta com o termo.",pair:null};
    case "relational":return{question:pair?"Como "+term+" se relaciona com "+pair.term+"?":"A quais conceitos "+term+" se conecta?",answer:term+" — "+def+"\n\n"+pairText,detail:"Confronte as definições e consulte a relação no Knowledge Graph. Não há correção automática.",pair};
    case "differential":return{question:pair?"Distinga "+term+" de "+pair.term+".":"Distinga "+term+" de um conceito semelhante.",answer:term+" — "+def+"\n\n"+pairText,detail:"Identifique a diferença de natureza, função ou mecanismo.",pair};
    case "applied":return{question:"Em que situação você utilizaria "+term+"? Dê um exemplo.",answer:def+(c.example?"\n\nExemplo: "+c.example:""),detail:"Use a definição como parâmetro para avaliar a aplicação.",pair:null};
    case "inferential":return{question:"Se você removesse ou modificasse "+term+" em um contexto em que ele é necessário, o que mudaria? Justifique.",answer:def,detail:"Examine o mecanismo na explicação aprofundada e formule consequências que realmente decorrem dele.",pair:null};
    case "explanatory":return{question:"Explique "+term+" com suas próprias palavras, sem consultar a definição.",answer:def,detail:"Compare a sua formulação com a referência e identifique lacunas.",pair:null};
    default:return{question:term,answer:def,detail:"",pair:null};
  }
}
window.LexiconLearning=Object.freeze({MODES,TYPES,GRADE,blank,validate,merge,addNote,latest,notesFor,recordRating,recordReview,priority,prompt,questionText});
})();
