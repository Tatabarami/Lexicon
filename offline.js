/* Offline is a separate local study session; the online admin session is not changed. */
(function(){
"use strict";
const VERSION="12.4.1",button=document.getElementById("offline-toggle"),status=document.getElementById("offline-status");
if(!button||!status)return;
const offline=new URLSearchParams(location.search).get("offline")==="1";
const setStatus=text=>{status.textContent=text;status.hidden=!text;};
const base=new URL("./",location.href),onlineURL=new URL("index.html",base),offlineURL=new URL("index.html?offline=1",base);
const supported="serviceWorker" in navigator&&window.isSecureContext;
function check(worker,type="lexicon-offline-ready",timeout=2000){
  return new Promise(resolve=>{
    if(!worker){resolve(null);return;}
    const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null);},timeout);
    channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data);};
    try{worker.postMessage({type},[channel.port2]);}catch{clearTimeout(timer);channel.port1.close();resolve(null);}
  });
}
async function waitForCopy(registration){
  const deadline=Date.now()+45000;
  do{
    const result=await check(registration.active);
    if(result?.version===VERSION&&result.ready)return;
    if(!registration.installing&&!registration.waiting&&registration.active&&result?.version===VERSION&&!result.ready)throw Error("A cópia está incompleta. Reconecte-se e tente novamente.");
    if(!registration.installing&&!registration.waiting&&!registration.active)throw Error("Não foi possível instalar a cópia. Confira se todos os arquivos foram publicados.");
    await new Promise(resolve=>setTimeout(resolve,250));
  }while(Date.now()<deadline);
  throw Error("O download demorou demais. Confira a conexão e tente novamente.");
}
if(offline){
  button.textContent="Voltar online";
  setStatus("Modo offline · Seus estudos são salvos neste navegador, separados da conta administrativa. Fontes externas precisam de internet.");
  button.addEventListener("click",()=>{
    if(navigator.onLine===false){setStatus("Sem conexão. Você pode continuar estudando offline. Reconecte-se para voltar à conta.");return;}
    location.assign(onlineURL.href);
  });
  return;
}
if(!supported){button.hidden=true;return;}
button.addEventListener("click",async()=>{
  if(document.body.dataset.role==="owner"&&!confirm("O modo offline usa o progresso local deste navegador, separado da sua conta. Aguarde a confirmação de sincronização dos dados administrativos antes de sair. Continuar?"))return;
  button.disabled=true;setStatus("Preparando o Lexicon para acesso offline…");
  try{
    // Use an existing complete copy without fetching again, including when the current tab loses connectivity.
    let registration=await navigator.serviceWorker.getRegistration(base.href);
    let result=await check(registration?.active);
    if(result?.version!==VERSION||!result.ready){
      if(navigator.onLine===false)throw Error("Conecte-se à internet para preparar a primeira cópia.");
      if(result?.version===VERSION){
        result=await check(registration.active,"lexicon-offline-repair",45000);
        if(!result?.ready)throw Error("Não foi possível recuperar a cópia. Confira a conexão e tente novamente.");
      }else{
        registration=await navigator.serviceWorker.register(new URL("offline-sw.js?v="+VERSION,base),{scope:base.pathname,updateViaCache:"none"});
        await waitForCopy(registration);
      }
    }
    location.assign(offlineURL.href);
  }catch(error){
    setStatus(error.message||"Não foi possível preparar o acesso offline.");button.disabled=false;
  }
});
})();
