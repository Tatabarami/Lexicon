/* Lexicon 8.0 — authentication and role gateway */
(function(){
"use strict";
const PROJECT_URL="https://gonyshbafxtjjargilcx.supabase.co";
const PUBLISHABLE_KEY="sb_publishable_roIgGA3wwqLA-3P6takSmg_GhvGXquM";
const $=id=>document.getElementById(id);
let client=null, resolveAccess, granted=null, busy=false;
let recovery=new URLSearchParams(location.search).get("recovery")==="1" ||
  new URLSearchParams(location.hash.slice(1)).get("type")==="recovery";
let ready=new Promise(resolve=>{resolveAccess=resolve;});
window.LexiconAccess=Object.freeze({ready,get client(){return client;}});
const cleanURL=()=>location.origin+location.pathname;
const message=(text)=>{$("auth-message").textContent=text;};
function view(name){
  for(const pane of ["login","signup","forgot","reset"])$("auth-"+pane).hidden=pane!==name;
  $("auth-tabs").hidden=name==="reset";
  for(const b of document.querySelectorAll("[data-auth]"))b.setAttribute("aria-pressed",String(b.dataset.auth===name));
  message("");
}
function lock(value){
  busy=value;
  for(const b of document.querySelectorAll("#auth-gate button[type=submit]"))b.disabled=value||!client;
}
async function action(task){
  if(busy||!client)return;
  lock(true);
  try{await task();}catch(error){message(error?.message||"Não foi possível concluir. Tente novamente.");}
  finally{lock(false);}
}
function reloadClean(){location.replace(cleanURL());}
function lockWorkspace(){
  $("workspace").hidden=true;
  $("auth-gate").hidden=false;
  document.body.removeAttribute("data-role");
}
async function authorize(){
  try{
    const {data,error}=await client.auth.getSession();
    if(error)throw error;
    if(recovery){
      view("reset");
      if(!data.session)message("Link inválido ou expirado. Volte ao login e solicite outro.");
      return;
    }
    if(!data.session){view("login");return;}
    const verified=await client.auth.getUser();
    if(verified.error||!verified.data.user)throw new Error("Sessão inválida. Entre novamente.");
    const roleResult=await client.rpc("lexicon_is_owner");
    if(roleResult.error||typeof roleResult.data!=="boolean"){
      throw new Error("Não foi possível verificar a permissão. Execute a configuração de segurança no Supabase e recarregue.");
    }
    const user=verified.data.user;
    granted={role:roleResult.data?"owner":"reader",user};
    document.body.dataset.role=granted.role;
    $("account-email").textContent=user.email||"Conta";
    $("account-role").textContent=granted.role==="owner"?"Administrador":"Leitura";
    $("auth-gate").hidden=true;
    resolveAccess(Object.freeze(granted));
    // Do not display the workspace until script.js has loaded the allowed data.
  }catch(error){
    lockWorkspace();view("login");message(error.message||"Não foi possível verificar o acesso.");
    $("auth-retry").hidden=false;
  }
}
for(const b of document.querySelectorAll("[data-auth]"))b.addEventListener("click",()=>view(b.dataset.auth));
$("signup-arrival").addEventListener("input",()=>{
  $("arrival-count").textContent=String($("signup-arrival").value.length)+"/140";
});
$("auth-login").addEventListener("submit",e=>{
  e.preventDefault();action(async()=>{
    message("Entrando…");
    const {error}=await client.auth.signInWithPassword({email:$("login-email").value.trim(),password:$("login-password").value});
    if(error)throw error;
    $("login-password").value="";
    reloadClean();
  });
});
$("auth-signup").addEventListener("submit",e=>{
  e.preventDefault();action(async()=>{
    const email=$("signup-email").value.trim(),password=$("signup-password").value;
    const arrival=$("signup-arrival").value.trim().slice(0,140);
    const {data,error}=await client.auth.signUp({email,password,options:{
      emailRedirectTo:cleanURL(),data:{lexicon_arrival:arrival}
    }});
    if(error)throw error;
    $("signup-password").value="";
    if(data.session){reloadClean();return;}
    view("login");
    message("Se o cadastro foi aceito, você receberá um e-mail de confirmação. Abra o link para acessar o Lexicon.");
  });
});
$("auth-forgot").addEventListener("submit",e=>{
  e.preventDefault();action(async()=>{
    const {error}=await client.auth.resetPasswordForEmail($("forgot-email").value.trim(),{redirectTo:cleanURL()+"?recovery=1"});
    if(error)throw error;
    message("Se houver uma conta para esse e-mail, você receberá um link para criar uma nova senha.");
  });
});
$("auth-reset").addEventListener("submit",e=>{
  e.preventDefault();action(async()=>{
    if(!recovery)throw new Error("Solicite um novo link de recuperação.");
    const {error}=await client.auth.updateUser({password:$("reset-password").value});
    if(error)throw error;
    $("reset-password").value="";
    recovery=false;
    const result=await client.auth.signOut({scope:"local"});
    if(result.error)throw result.error;
    reloadClean();
  });
});
$("auth-return").addEventListener("click",()=>action(async()=>{
  const {error}=await client.auth.signOut({scope:"local"});
  if(error)throw error;
  reloadClean();
}));
$("auth-retry").addEventListener("click",()=>location.reload());
$("account-logout").addEventListener("click",()=>action(async()=>{
  lockWorkspace();message("Saindo…");
  const {error}=await client.auth.signOut({scope:"local"});
  if(error){message("Não foi possível sair. Recarregue e tente novamente.");return;}
  reloadClean();
}));
$("load-signups").addEventListener("click",async()=>{
  if(!granted||granted.role!=="owner")return;
  const list=$("signup-list");list.replaceChildren();
  $("signup-list-status").textContent="Carregando…";
  try{
    const {data,error}=await client.rpc("lexicon_list_signups");
    if(error)throw error;
    for(const row of data||[]){
      const li=document.createElement("li");
      const email=document.createElement("strong");email.textContent=row.email||"Sem e-mail";
      const arrival=document.createElement("p");arrival.textContent=row.arrival||"Sem resposta.";
      li.append(email,arrival);list.append(li);
    }
    $("signup-list-status").textContent=(data||[]).length+" contas recentes.";
  }catch(error){$("signup-list-status").textContent="Não foi possível listar os cadastros.";}
});
if(!window.supabase||typeof window.supabase.createClient!=="function"){
  view("login");message("Não foi possível carregar a autenticação. Verifique a conexão e recarregue.");
  $("auth-retry").hidden=false;
  lock(true);
  return;
}
try{
  client=window.supabase.createClient(PROJECT_URL,PUBLISHABLE_KEY,{auth:{flowType:"implicit",detectSessionInUrl:true}});
  client.auth.onAuthStateChange((event,session)=>{
    if(event==="PASSWORD_RECOVERY"){
      recovery=true;lockWorkspace();view("reset");
    }
    if(granted&&(!session||session.user.id!==granted.user.id)){
      lockWorkspace();setTimeout(reloadClean,0);
    }
  });
  lock(false);
  authorize();
}catch(error){message("Autenticação indisponível. Recarregue a página.");$("auth-retry").hidden=false;}
})();
