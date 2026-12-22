/* Lexicon 8.1.1 — public reading, verified owner access via email OTP */
(function(){
"use strict";
const PROJECT_URL="https://gonyshbafxtjjargilcx.supabase.co";
const PUBLISHABLE_KEY="sb_publishable_roIgGA3wwqLA-3P6takSmg_GhvGXquM";
const $=id=>document.getElementById(id);
const reader=Object.freeze({role:"reader",user:null});
let client=null, granted=reader, busy=false, requestedEmail="";
let resolveAccess;
const ready=new Promise(resolve=>{resolveAccess=resolve;});
window.LexiconAccess=Object.freeze({ready,get client(){return client;}});
const message=text=>{$("auth-message").textContent=text;};
const cleanURL=()=>location.origin+location.pathname;
function reload(){location.replace(cleanURL());}
function lock(value){
  busy=value;
  for(const b of document.querySelectorAll("#admin-access button[type=submit]")) b.disabled=value||!client;
}
function describe(error){
  const code=error?.code;
  if(code==="otp_expired") return "Código inválido ou expirado. Solicite outro e use apenas o mais recente.";
  if(code==="over_email_send_rate_limit"||code==="over_request_rate_limit"||error?.status===429) return "Limite de tentativas atingido. Aguarde antes de solicitar outro código.";
  if(code==="email_address_not_authorized") return "O serviço de e-mail do Supabase não autorizou o envio para este endereço.";
  return error?.message||"Não foi possível concluir. Tente novamente.";
}
async function action(task){
  if(busy||!client)return;
  lock(true);
  try{await task();}catch(error){message(describe(error));}
  finally{lock(false);}
}
async function verifyRole(){
  const sessionResult=await client.auth.getSession();
  if(sessionResult.error)throw sessionResult.error;
  if(!sessionResult.data.session)return reader;
  const verified=await client.auth.getUser();
  if(verified.error||!verified.data.user)throw new Error("Sessão inválida. Solicite um novo código.");
  const role=await client.rpc("lexicon_is_owner");
  if(role.error||typeof role.data!=="boolean")throw new Error("Não foi possível verificar a permissão de administração. Confira o SQL de segurança no Supabase.");
  return role.data&&verified.data.user.id==="7e2ef3a8-4ada-4632-a70e-ced046059007"?Object.freeze({role:"owner",user:verified.data.user}):reader;
}
function activate(access){
  granted=access;
  document.body.dataset.role=access.role;
  if(access.role==="owner"){
    $("account-role").textContent="Administrador";
    $("account-email").textContent=access.user.email||"Conta";
  }
  resolveAccess(access);
}
$("otp-request").addEventListener("submit",event=>{
  event.preventDefault();
  action(async()=>{
    const email=$("admin-email").value.trim();
    message("Solicitando código…");
    const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:false}});
    if(error)throw error;
    requestedEmail=email;
    $("otp-request").hidden=true;
    $("otp-verify").hidden=false;
    $("admin-code").value="";
    $("admin-code").focus();
    message("Se o endereço estiver autorizado, você receberá um código. Consulte seu e-mail.");
  });
});
$("otp-verify").addEventListener("submit",event=>{
  event.preventDefault();
  action(async()=>{
    const token=$("admin-code").value.trim();
    if(!requestedEmail||!/^\d{6,8}$/.test(token))throw new Error("Informe o código de 6 a 8 dígitos recebido por e-mail.");
    message("Verificando código…");
    const {error}=await client.auth.verifyOtp({email:requestedEmail,token,type:"email"});
    if(error)throw error;
    $("admin-code").value="";
    const access=await verifyRole();
    if(access.role!=="owner"){
      await client.auth.signOut({scope:"local"});
      throw new Error("Este usuário não possui permissão de administração.");
    }
    reload();
  });
});
$("otp-back").addEventListener("click",()=>{
  if(busy)return;
  requestedEmail="";
  $("otp-verify").hidden=true;
  $("otp-request").hidden=false;
  $("admin-code").value="";
  $("admin-email").focus();
  message("");
});
$("account-logout").addEventListener("click",()=>action(async()=>{
  const {error}=await client.auth.signOut({scope:"local"});
  if(error)throw error;
  $("workspace").hidden=true;
  document.body.dataset.role="reader";
  reload();
}));
// Retain access to responses captured by the older signup form, without offering new signup.
$("load-signups").addEventListener("click",async()=>{
  if(granted.role!=="owner")return;
  const list=$("signup-list");list.replaceChildren();
  $("signup-list-status").textContent="Carregando…";
  try{
    const {data,error}=await client.rpc("lexicon_list_signups");
    if(error)throw error;
    for(const row of data||[]){
      const li=document.createElement("li"),email=document.createElement("strong"),arrival=document.createElement("p");
      email.textContent=row.email||"Sem e-mail";arrival.textContent=row.arrival||"Sem resposta.";
      li.append(email,arrival);list.append(li);
    }
    $("signup-list-status").textContent=(data||[]).length+" contas anteriores.";
  }catch(error){$("signup-list-status").textContent="Não foi possível listar os cadastros.";}
});
// Offline study never creates a Supabase client or treats cached identity as authorization.
if(new URLSearchParams(location.search).get("offline")==="1"){
  $("admin-access").hidden=true;
  lock(false);activate(reader);return;
}
if(!window.supabase||typeof window.supabase.createClient!=="function"){
  message("A administração está temporariamente indisponível. A consulta pública continua disponível.");
  lock(false);activate(reader);return;
}
try{
  client=window.supabase.createClient(PROJECT_URL,PUBLISHABLE_KEY,{auth:{detectSessionInUrl:false,storageKey:"lexicon-workspaces-auth-v1"}});
  client.auth.onAuthStateChange((_event,session)=>{
    if(granted.role==="owner"&&(!session||session.user.id!==granted.user.id)){
      $("workspace").hidden=true;
      document.body.dataset.role="reader";
      setTimeout(reload,0);
    }
  });
  lock(true);
  // If the network is slow, fail closed to public reading rather than blocking the site.
  let timeout;
  Promise.race([verifyRole(),new Promise((_,reject)=>{
    timeout=setTimeout(()=>reject(new Error("A verificação de administração demorou. Recarregue ou solicite um código.")),5000);
  })]).then(activate).catch(error=>{message(describe(error));activate(reader);})
    .finally(()=>{clearTimeout(timeout);lock(false);});
}catch(error){
  client=null;message("A administração está indisponível. A consulta pública continua disponível.");lock(false);activate(reader);
}
})();
