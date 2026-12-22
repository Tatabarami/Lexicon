/* 11.0-alpha.1. Taxonomy domain model, no network/storage/UI dependencies. */
(function(){
"use strict";
function create(seed,conceptIds,prefix="draft") {
  const ids=new Set(conceptIds), domains=new Map(), links=new Map();
  const fail=m=>{throw new Error(m);};
  const validId=id=>typeof id==="string"&&/^[a-z0-9-]{1,100}$/.test(id);
  const get=id=>domains.get(id)||fail("Domínio inexistente.");
  const nameOf=n=>{const t=String(n||"").trim();if(!t||t.length>100)fail("Nome obrigatório, até 100 caracteres.");return t;};
  function ancestors(id) {
    const found=new Set();
    while(id!==null){
      if(found.has(id))fail("Ciclo na hierarquia.");
      found.add(id);id=get(id).parentId;
    }
    return found;
  }
  function active(id){return [...ancestors(id)].every(x=>!get(x).archived);}
  function validateSibling(name,parentId,except){
    if([...domains.values()].some(d=>d.id!==except&&d.parentId===parentId&&d.name.toLocaleLowerCase("pt-BR")===name.toLocaleLowerCase("pt-BR")))fail("Já existe um domínio com esse nome neste nível.");
  }
  function associate(conceptId,domainId){
    if(!ids.has(conceptId))fail("Conceito inexistente.");
    if(!active(domainId))fail("Domínio arquivado.");
    if(!links.has(conceptId))links.set(conceptId,new Set());
    links.get(conceptId).add(domainId);
  }
  for(const d of seed.domains){
    if(!validId(d.id)||domains.has(d.id)||!(d.parentId===null||validId(d.parentId)))fail("Identificador de domínio inválido.");
    domains.set(d.id,{id:d.id,name:nameOf(d.name),parentId:d.parentId,archived:!!d.archived});
  }
  for(const d of domains.values()){ancestors(d.id);validateSibling(d.name,d.parentId,d.id);}
  for(const link of seed.links)associate(link.conceptId,link.domainId);
  let counter=0;
  function add(name,parentId=null){
    name=nameOf(name); if(parentId!==null&&!active(parentId))fail("Domínio pai arquivado.");
    validateSibling(name,parentId);
    let id;do{id=prefix+"-domain-"+(++counter);}while(domains.has(id));
    domains.set(id,{id,name,parentId,archived:false});return id;
  }
  function rename(id,name){const d=get(id);name=nameOf(name);validateSibling(name,d.parentId,id);d.name=name;}
  function move(id,parentId=null){
    const d=get(id);if(parentId!==null&&(!active(parentId)||ancestors(parentId).has(id)))fail("Não é possível mover um domínio para si mesmo, descendentes ou domínio arquivado.");
    validateSibling(d.name,parentId,id);d.parentId=parentId;
  }
  function archive(id,flag=true){get(id).archived=!!flag;}
  function dissociate(cid,did){if(!ids.has(cid))fail("Conceito inexistente.");get(did);links.get(cid)?.delete(did);}
  function matches(cid,did){if(!did)return ids.has(cid);if(!domains.has(did)||!active(did))return false;return [...(links.get(cid)||[])].some(x=>active(x)&&ancestors(x).has(did));}
  function list(includeArchived=false){
    const result=[];const children=parent=>[...domains.values()].filter(d=>d.parentId===parent&&(includeArchived||active(d.id))).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
    function walk(parent,depth){for(const d of children(parent)){result.push({...d,depth,active:active(d.id)});walk(d.id,depth+1);}}
    walk(null,0);return result;
  }
  return Object.freeze({add,rename,move,archive,associate,dissociate,matches,list,registerConcept:id=>{if(!validId(id)||ids.has(id))fail("Identificador de conceito inválido ou duplicado.");ids.add(id);},has:id=>domains.has(id),active,direct:cid=>[...(links.get(cid)||[])],name:id=>get(id).name,snapshot:()=>({domains:[...domains.values()].map(d=>({...d})),links:[...links].flatMap(([conceptId,ds])=>[...ds].map(domainId=>({conceptId,domainId})))})});
}
window.LexiconTaxonomy=Object.freeze({create});
})();
