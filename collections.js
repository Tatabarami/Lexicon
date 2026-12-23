/* Lexicon — personal study sets. Store references rather than copies of concepts. */
(function(){
"use strict";
const idOk=id=>typeof id==="string"&&/^[a-z0-9-]+$/.test(id)&&id.length<=300;
const collectionId=id=>idOk(id)&&id.startsWith("col-");
const ruleKeys=["importanceMin","confidenceMax","interestMin","errorsMin","dueOnly","category"];
const safeInt=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function rules(raw){
  if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Regras de coleção inválidas.");
  const result={};
  for(const key of ruleKeys){
    if(!Object.hasOwn(raw,key)||raw[key]===null||raw[key]==="")continue;
    const v=raw[key];
    if(key==="category"&&typeof v==="string"&&v.trim()&&v.length<=500)result[key]=v.trim();
    else if(key==="dueOnly"&&v===true)result[key]=true;
    else if(["importanceMin","interestMin","confidenceMax"].includes(key)&&safeInt(v,0,5))result[key]=v;
    else if(key==="errorsMin"&&safeInt(v,1,1000000))result[key]=v;
    else throw Error("Regra inválida: "+key);
  }
  return result;
}
function validate(raw){
  if(raw===undefined)return [];
  if(!Array.isArray(raw))throw Error("Coleções inválidas.");
  const seen=new Set();
  return raw.map(c=>{
    if(!c||!collectionId(c.id)||!idOk(c.workspaceId)||!Number.isFinite(c.at)||c.at<0||seen.has(c.id))throw Error("Identificador de coleção inválido ou duplicado.");
    seen.add(c.id);
    const base={id:c.id,workspaceId:c.workspaceId,at:c.at};
    if(c.deleted===true)return {...base,deleted:true};
    if(typeof c.name!=="string"||!c.name.trim()||c.name.trim().length>100||!["manual","smart"].includes(c.kind))throw Error("Nome ou modalidade de coleção inválido.");
    if(c.kind==="manual"){
      if(!Array.isArray(c.members)||!c.members.every(idOk))throw Error("Conceitos da coleção inválidos.");
      return {...base,name:c.name.trim(),kind:c.kind,members:[...new Set(c.members)]};
    }
    const checked=rules(c.rules);
    if(!Object.keys(checked).length)throw Error("Defina ao menos uma regra.");
    return {...base,name:c.name.trim(),kind:c.kind,rules:checked};
  });
}
function merge(a,b){
  const entries=new Map(validate(a).map(c=>[c.id,c]));
  for(const c of validate(b)){const old=entries.get(c.id);if(!old||c.at>old.at||(c.at===old.at&&c.deleted))entries.set(c.id,c);}
  return [...entries.values()];
}
function live(records,workspace){return (records||[]).filter(c=>!c.deleted&&c.workspaceId===workspace);}
function assertScope(records,workspace,check){
  for(const c of records||[]){
    if(c.workspaceId!==workspace)throw Error("Coleção de outro workspace.");
    if(c.kind==="manual")for(const id of c.members)check(id);
  }
}
function members(c,concepts,state,now=Date.now()){
  if(!c||c.deleted)return new Set();
  if(c.kind==="manual"){const ids=new Set(c.members);return new Set(concepts.filter(x=>ids.has(x.id)).map(x=>x.id));}
  const r=c.rules,errors=new Map();
  if(r.errorsMin!==undefined)for(const t of state.learning.assessments||[])for(const a of t.answers)if(a.id!==a.chosenId)errors.set(a.id,(errors.get(a.id)||0)+1);
  const level=(map,id)=>Object.hasOwn(map,id)?map[id]:0;
  return new Set(concepts.filter(x=>{
    const id=x.id,p=Object.hasOwn(state.progress,id)?state.progress[id]:null;
    return (r.importanceMin===undefined||level(state.importance,id)>=r.importanceMin)&&
      (r.confidenceMax===undefined||level(state.confidence,id)<=r.confidenceMax)&&
      (r.interestMin===undefined||level(state.interest,id)>=r.interestMin)&&
      (r.errorsMin===undefined||(errors.get(id)||0)>=r.errorsMin)&&
      (!r.dueOnly||!p||p.due<=now)&&(!r.category||x.category===r.category);
  }).map(x=>x.id));
}
function newId(){return "col-"+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));}
window.LexiconCollections=Object.freeze({validate,merge,live,assertScope,members,newId});
})();
