/* Lexicon — configured, independent workspaces. */
(function(){
"use strict";
const fail=m=>{throw new Error(m);};
const clone=x=>JSON.parse(JSON.stringify(x));
function create(initial,pythonSeed,config,catalogs=new Map()){
  if(!Array.isArray(config))fail("workspaces.json deve conter uma lista de workspaces.");
  const spaces=new Map(),concepts=new Map(),names=new Set();
  for(const row of config){
    if(!row||typeof row.id!=="string"||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.id)||row.id.length>100||spaces.has(row.id))
      fail("ID de workspace inválido ou duplicado em workspaces.json.");
    const name=typeof row.name==="string"?row.name.trim():"";
    if(!name||name.length>100||names.has(name.toLocaleLowerCase("pt-BR"))||typeof row.active!=="boolean")
      fail("Nome ou estado de workspace inválido em workspaces.json.");
    names.add(name.toLocaleLowerCase("pt-BR"));
    const isPython=row.id==="python";
    const records=isPython?initial:(catalogs.get(row.id)||[]);
    const taxonomy=window.LexiconTaxonomy.create(isPython?pythonSeed:{domains:[],links:[]},records.map(c=>c.id),row.id);
    for(const record of records){
      if(concepts.has(record.id))fail("ID de conceito duplicado.");
      if(!isPython&&row.idPrefix&&!record.id.startsWith(row.idPrefix))fail("ID de conceito fora do escopo do workspace.");
      concepts.set(record.id,{workspaceId:row.id,record:clone(record)});
    }
    spaces.set(row.id,{id:row.id,name,archived:!row.active,taxonomy});
  }
  if(!spaces.has("python"))fail("Preserve o registro python em workspaces.json.");
  const get=id=>spaces.get(id)||fail("Workspace inexistente.");
  const active=id=>spaces.has(id)&&!get(id).archived;
  function owns(id,cid){return concepts.get(cid)?.workspaceId===id;}
  function assertPair(id,a,b){
    if(!active(id)||!owns(id,a)||!owns(id,b))fail("Conceitos precisam pertencer ao mesmo workspace ativo.");
    if(a===b)fail("Selecione conceitos distintos.");
  }
  function listConcepts(id){
    if(get(id).archived)return [];
    return [...concepts.values()].filter(c=>c.workspaceId===id).map(c=>{
      const copy=clone(c.record);copy.related=(copy.related||[]).filter(r=>owns(id,r));return copy;
    });
  }
  function taxonomy(id){
    if(!active(id))fail("Workspace inativo.");
    const t=get(id).taxonomy;
    return Object.freeze({
      matches:(cid,did)=>owns(id,cid)&&t.matches(cid,did),list:t.list,has:t.has,active:t.active,
      direct:cid=>owns(id,cid)?t.direct(cid):[],name:t.name
    });
  }
  function list(){return [...spaces.values()].map(s=>({id:s.id,name:s.name,archived:s.archived,count:[...concepts.values()].filter(c=>c.workspaceId===s.id).length}));}
  return Object.freeze({list,assertPair,owns,listConcepts,taxonomy,name:id=>get(id).name,active});
}
window.LexiconWorkspaces=Object.freeze({create});
})();
