/* Lexicon 11.0-alpha.1.1 — independent workspaces, no IO. */
(function(){
"use strict";
const fail=m=>{throw new Error(m);};
const cleanName=(value,max=100)=>{const s=String(value||"").trim();if(!s||s.length>max)fail("Informe um nome de até "+max+" caracteres.");return s;};
const clone=x=>JSON.parse(JSON.stringify(x));
function create(initial,pythonSeed){
  const spaces=new Map(),concepts=new Map();
  let serial=0;
  const key=(prefix,map)=>{let id;do{id=prefix+"-"+(++serial);}while(map.has(id));return id;};
  const get=id=>spaces.get(id)||fail("Workspace inexistente.");
  const writable=id=>{const s=get(id);if(s.archived)fail("Workspace arquivado.");return s;};
  function uniqueName(name,except){if([...spaces.values()].some(s=>s.id!==except&&s.name.toLocaleLowerCase("pt-BR")===name.toLocaleLowerCase("pt-BR")))fail("Já existe um workspace com esse nome.");}
  function addWorkspace(name){
    name=cleanName(name);uniqueName(name);
    const id=key("workspace",spaces);
    spaces.set(id,{id,name,archived:false,taxonomy:window.LexiconTaxonomy.create({domains:[],links:[]},[],id)});
    return id;
  }
  function renameWorkspace(id,name){const s=get(id);name=cleanName(name);uniqueName(name,id);s.name=name;}
  function archiveWorkspace(id,flag=true){get(id).archived=!!flag;}
  // Existing IDs and public contents remain unchanged. One explicit owner per concept.
  for(const record of initial){
    if(concepts.has(record.id))fail("ID de conceito duplicado.");concepts.set(record.id,{workspaceId:"python",record:clone(record)});
  }
  spaces.set("python",{id:"python",name:"Python",archived:false,taxonomy:window.LexiconTaxonomy.create(pythonSeed,initial.map(c=>c.id),"python")});
  function owns(id,cid){return concepts.get(cid)?.workspaceId===id;}
  function assertPair(id,a,b){
    writable(id);if(!owns(id,a)||!owns(id,b))fail("Conceitos precisam pertencer ao mesmo workspace.");if(a===b)fail("Selecione conceitos distintos.");
  }
  function addConcept(id,term,definition,domainId=""){
    const space=writable(id);term=cleanName(term,160);definition=String(definition||"").trim();
    if(!definition||definition.length>10000)fail("Preencha a definição (até 10.000 caracteres).");
    if(domainId&&(!space.taxonomy.has(domainId)||!space.taxonomy.active(domainId)))fail("Domínio inválido neste workspace.");
    const cid=key("draft-concept",concepts);
    space.taxonomy.registerConcept(cid);
    if(domainId)space.taxonomy.associate(cid,domainId);
    concepts.set(cid,{workspaceId:id,record:{id:cid,term,definition,category:domainId?space.taxonomy.name(domainId):"Geral",related:[],example:"",deepDefinition:"",referenceDefinition:"",deepSource:"",referenceSource:""}});
    return cid;
  }
  function listConcepts(id){
    const s=get(id);if(s.archived)return [];
    return [...concepts.values()].filter(c=>c.workspaceId===id).map(c=>{
      const copy=clone(c.record);copy.related=(copy.related||[]).filter(r=>owns(id,r));return copy;
    });
  }
  function taxonomy(id){
    const s=writable(id),t=s.taxonomy;
    return Object.freeze({
      add:(...a)=>t.add(...a),rename:(...a)=>t.rename(...a),move:(...a)=>t.move(...a),archive:(...a)=>t.archive(...a),
      associate:(cid,did)=>{assertOwned(id,cid);t.associate(cid,did);},dissociate:(cid,did)=>{assertOwned(id,cid);t.dissociate(cid,did);},
      matches:(cid,did)=>owns(id,cid)&&t.matches(cid,did),list:t.list,has:t.has,active:t.active,direct:cid=>owns(id,cid)?t.direct(cid):[],name:t.name
    });
  }
  function assertOwned(id,cid){if(!owns(id,cid))fail("Conceito de outro workspace.");}
  function list(){return [...spaces.values()].map(s=>({id:s.id,name:s.name,archived:s.archived,count:[...concepts.values()].filter(c=>c.workspaceId===s.id).length}));}
  return Object.freeze({list,addWorkspace,renameWorkspace,archiveWorkspace,addConcept,assertPair,owns,listConcepts,taxonomy,name:id=>get(id).name,active:id=>spaces.has(id)&&!get(id).archived});
}
window.LexiconWorkspaces=Object.freeze({create});
})();
