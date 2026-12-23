/* Lexicon — opt-in local copy of public resources. Never cache cloud/auth responses. */
"use strict";
const VERSION="12.4.2";
const BASE=new URL(self.registration.scope);
const CACHE="lexicon-offline:"+BASE.pathname+":"+VERSION;
const INDEX=new URL("index.html",BASE).href;
const OFFLINE=new URL("index.html?offline=1",BASE).href;
const MANIFEST=new URL("__lexicon_offline_manifest__",BASE).href;
const localURL=path=>new URL(path,BASE).href;
function appPage(url){return url.origin===BASE.origin&&(url.pathname===BASE.pathname||url.pathname===new URL(INDEX).pathname);}
function offlinePage(url){return appPage(url)&&url.searchParams.get("offline")==="1";}
async function prepare(){
  const cache=await caches.open(CACHE);
  await cache.delete(MANIFEST);
  const response=await fetch(INDEX,{cache:"reload",credentials:"same-origin"});
  if(!response.ok)throw Error("Página não encontrada.");
  const html=await response.text();
  if(!html.includes('name="lexicon-offline-version" content="'+VERSION+'"'))throw Error("A versão publicada ainda não corresponde ao modo offline.");
  // Use the same HTML and local modules, omitting only the remote Supabase SDK.
  const shell=html.replace(/<script\b[^>]*\bsrc="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js[^"]*"[^>]*>\s*<\/script>/i,"");
  if(shell===html)throw Error("Não foi possível isolar o cliente de autenticação.");
  // Follow the exact versioned local script and stylesheet URLs in the published page.
  const resources=[...shell.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/gi)].map(m=>new URL(m[1],BASE)).filter(u=>u.origin===BASE.origin&&u.pathname.startsWith(BASE.pathname)).map(u=>u.href);
  const configResponse=await fetch(localURL("catalogs/workspaces.json"),{cache:"reload",credentials:"same-origin"});
  if(!configResponse.ok)throw Error("Configuração indisponível.");
  const config=await configResponse.clone().json();
  if(!Array.isArray(config))throw Error("Configuração inválida.");
  for(const w of config)if(w.active&&w.id!=="python"){
    if(!/^catalogs\/[a-z0-9_-]+\.json$/.test(w.catalog))throw Error("Catálogo indisponível: "+w.name);
    resources.push(localURL(w.catalog));
  }
  resources.push(localURL("catalogs/python.json"),localURL("catalogs/python_archived.json"));
  const urls=[...new Set(resources)];
  // addAll fails as a unit if any required resource is unavailable.
  await cache.addAll(urls.map(url=>new Request(url,{cache:"reload",credentials:"same-origin"})));
  await cache.put(localURL("catalogs/workspaces.json"),configResponse);
  await cache.put(OFFLINE,new Response(shell,{headers:{"Content-Type":"text/html; charset=utf-8"}}));
  await cache.put(MANIFEST,new Response(JSON.stringify([OFFLINE,localURL("catalogs/workspaces.json"),...urls]),{headers:{"Content-Type":"application/json"}}));
}
self.addEventListener("install",event=>event.waitUntil((async()=>{
  try{await prepare();await self.skipWaiting();}catch(e){await caches.delete(CACHE);throw e;}
})()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
async function ready(){
  const cache=await caches.open(CACHE),manifest=await cache.match(MANIFEST);
  if(!manifest)return false;
  const urls=await manifest.json();
  return (await Promise.all(urls.map(u=>cache.match(u)))).every(Boolean);
}
self.addEventListener("message",event=>{
  if(!["lexicon-offline-ready","lexicon-offline-repair"].includes(event.data?.type)||!event.ports[0])return;
  event.waitUntil((async()=>{
    let ok=false;try{ok=await ready();if(!ok&&event.data.type==="lexicon-offline-repair"){await prepare();ok=await ready();}}catch{}
    event.ports[0].postMessage({version:VERSION,ready:ok});
  })());
});
function unavailable(){
  return new Response('A cópia offline está indisponível. Reconecte-se e prepare o Lexicon novamente.',{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
}
async function offlineShell(){return await ready()?(await (await caches.open(CACHE)).match(OFFLINE))||unavailable():unavailable();}
async function navigation(request){
  if(offlinePage(new URL(request.url)))return offlineShell();
  // Normal use is network-first so deploying an update never quietly freezes online use.
  try{return await fetch(request);}catch{
    if(await ready())return Response.redirect(OFFLINE,302);
    return unavailable();
  }
}
async function staticResource(event){
  // Offline has a fixed version of public assets, even if the network comes back.
  let offline=false;
  if(event.request.referrer){try{offline=offlinePage(new URL(event.request.referrer));}catch{}}
  if(!offline&&event.clientId){
    const client=await self.clients.get(event.clientId);
    if(client)offline=offlinePage(new URL(client.url));
  }
  if(!offline)return fetch(event.request);
  const cache=await caches.open(CACHE);
  return (await cache.match(event.request.url))||unavailable();
}
self.addEventListener("fetch",event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
  if(r.mode==="navigate"){if(appPage(u))event.respondWith(navigation(r));return;}
  if(/\.(?:js|css|json)$/.test(u.pathname))event.respondWith(staticResource(event));
});
