/* Version 11.1: isolated non-Python workspace records.
   No insert, delete, schema change, automatic conflict overwrite, or legacy localStorage write. */
(function(){
"use strict";
const copy=v=>JSON.parse(JSON.stringify(v));
const isObject=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const canonical=v=>Array.isArray(v)?v.map(canonical):isObject(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const required=["confidence","importance","interest","learning","overrides","progress","selected"];
function validRow(row,workspaceId){
  if(!row||row.workspace_id!==workspaceId||Number(row.schema_version)!==3||!Number.isSafeInteger(Number(row.revision))||Number(row.revision)<1||!isObject(row.data)||!required.every(k=>own(row.data,k)))throw Error("Registro de workspace incompatível; nenhuma gravação permitida.");
  return copy(row);
}
// Apply only changes to the validated representation; unchanged original values
// (including unknown top-level or nested fields) survive.
function delta(raw,before,after){
  if(equal(before,after))return raw===undefined?copy(after):copy(raw);
  if(isObject(before)&&isObject(after)&&isObject(raw)){
    const out=Object.assign(Object.create(null),copy(raw));
    for(const k of Object.keys(before))if(!own(after,k))delete out[k];
    for(const k of Object.keys(after))if(!own(before,k)||!equal(before[k],after[k]))out[k]=own(before,k)?delta(raw[k],before[k],after[k]):copy(after[k]);
    return out;
  }
  if(Array.isArray(raw)&&Array.isArray(before)&&Array.isArray(after)){
    const key=["id","eventId"].find(k=>[...before,...after].length&&[...before,...after].every(x=>isObject(x)&&typeof x[k]==="string"));
    if(key){
      const old=new Map(before.map(x=>[x[key],x])),source=new Map(raw.filter(x=>isObject(x)&&typeof x[key]==="string").map(x=>[x[key],x]));
      const nextKeys=new Set(after.map(x=>x[key]));
      return after.map(x=>old.has(x[key])?delta(source.get(x[key]),old.get(x[key]),x):copy(x)).concat(raw.filter(x=>!isObject(x)||typeof x[key]!=="string"||(!old.has(x[key])&&!nextKeys.has(x[key]))).map(copy));
    }
  }
  return copy(after);
}
function create(options){
  const {client,ownerId,storage,validate,status,blocked,onSaved,workspaceId}=options;
  if(typeof workspaceId!=="string"||workspaceId==="python"||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(workspaceId))throw Error("Workspace inválido.");
  const key="lexicon-v11-workspace-draft-"+workspaceId+"-"+ownerId,previousKey="lexicon-v11-workspace-previous-"+workspaceId+"-"+ownerId;
  let row=validRow(options.row,workspaceId),baseline=validate(row.data),state=copy(baseline),expected=null,paused=false,busy=false,timer=null;
  const draft=()=>({workspaceId,ownerId,base:copy(row),state:copy(state)});
  const stop=message=>{paused=true;clearTimeout(timer);status(message);blocked();};
  const read=()=>storage.getItem(key);
  const check=()=>{if(read()!==expected)throw Error("Outra aba modificou o rascunho. Exporte sua cópia e recarregue.");};
  const write=()=>{check();const serialized=JSON.stringify(draft());storage.setItem(key,serialized);expected=serialized;};
  const remove=()=>{check();storage.removeItem(key);expected=null;};
  try{
    expected=read();
    if(expected!==null){
      const d=JSON.parse(expected);
      if(d.workspaceId!==workspaceId||d.ownerId!==ownerId)throw Error("Rascunho de outra conta ou workspace.");
      const prior=validRow(d.base,workspaceId),priorState=validate(prior.data),pending=validate(d.state);
      const payload=delta(prior.data,priorState,pending);
      if(equal(row.data,payload)){remove();status("Dados sincronizados · revisão "+row.revision);}
      else if(Number(prior.revision)===Number(row.revision)&&equal(prior.data,row.data)){state=copy(pending);status("Rascunho recuperado · aguardando sincronização.");}
      else {stop("Conflito: a nuvem mudou desde a última edição. Exporte o rascunho e a cópia da nuvem; nada foi substituído.");}
    }else status("Sincronizado · revisão "+row.revision);
  }catch(e){stop("Edição bloqueada: "+e.message);}
  function changed(next,activeWorkspaceId){
    if(paused||activeWorkspaceId!==workspaceId)return false;
    // Verify data without replacing the in-memory object (the UI retains it).
    try{validate(next);state=copy(next);write();}
    catch(e){stop("Não foi possível guardar o rascunho. Exporte a cópia em memória. "+e.message);return false;}
    status("Alterações guardadas neste navegador · sincronização pendente.");
    schedule();return true;
  }
  function schedule(delay=500){if(paused)return;clearTimeout(timer);timer=setTimeout(flush,delay);}
  async function flush(){
    if(paused||busy)return;
    clearTimeout(timer);
    if(equal(state,baseline)){try{if(expected!==null)remove();status("Sincronizado · revisão "+row.revision);}catch(e){stop(e.message);}return;}
    busy=true;
    const sent=copy(state),old=copy(row),payload=delta(old.data,baseline,sent);
    try{
      check();
      const auth=await client.auth.getUser();
      if(auth.error||auth.data?.user?.id!==ownerId)throw Error("Sessão administrativa inválida.");
      const role=await client.rpc("lexicon_is_owner");
      if(role.error||role.data!==true)throw Error("Permissão administrativa não confirmada.");
      check();
      if(paused)return;
      if(Number(old.revision)>=Number.MAX_SAFE_INTEGER)throw Error("Limite de revisão atingido.");
      storage.setItem(previousKey,JSON.stringify(old));
      // Compare-and-swap: only the same owner, exact revision and schema can be updated.
      const result=await client.from("lexicon_workspace_data").update({data:payload,revision:Number(old.revision)+1,updated_at:new Date().toISOString()}).eq("user_id",ownerId).eq("workspace_id",workspaceId).eq("schema_version",3).eq("revision",Number(old.revision)).select("workspace_id,data,schema_version,revision,updated_at").maybeSingle();
      if(result.error)throw result.error;
      if(!result.data){stop("Conflito de revisão: outro dispositivo alterou a nuvem. Exporte o rascunho e recarregue. Nenhuma versão foi sobrescrita.");return;}
      row=validRow(result.data,workspaceId);baseline=validate(row.data);
      onSaved(copy(row));
      if(equal(state,sent)){remove();status("Sincronizado · revisão "+row.revision);}
      else{write();status("Novas alterações aguardam sincronização.");schedule();}
    }catch(e){
      status("Sincronização pendente: "+(e.message||"falha de conexão")+". O rascunho permanece neste navegador. Tente novamente.");
      // A concurrent local write is also unsafe: fail closed.
      try{check();}catch(err){stop(err.message);}
    }finally{busy=false;}
  }
  function externalChange(){if(!paused){try{check();}catch(e){stop(e.message);}}}
  function exportDraft(){
    // Include both stored and in-memory copies, even after a local-storage conflict.
    let stored=null;try{stored=read();}catch(_){}
    let parsed=null;try{parsed=stored?JSON.parse(stored):null;}catch(_){parsed=stored;}
    return {workspaceId,ownerId,storedDraft:parsed,inMemory:draft()};
  }
  function discard(){
    if(busy)throw Error("Aguarde a sincronização terminar.");
    check();remove();paused=true;clearTimeout(timer);
  }
  const previous=()=>{try{return JSON.parse(storage.getItem(previousKey)||"null");}catch(_){return null;}};
  return Object.freeze({previous,initial:()=>copy(state),ready:()=>!paused,changed,flush,schedule,externalChange,exportDraft,discard,key});
}
window.LexiconWorkspaceSync=Object.freeze({create,delta,equal});
})();
