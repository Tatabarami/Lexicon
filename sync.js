/* Lexicon Cloud — synchronization protocol v2.
 * The publishable key is intentionally public. Database RLS controls access.
 */
(function () {
"use strict";
const URL = "https://gonyshbafxtjjargilcx.supabase.co";
const PUBLIC_KEY = "sb_publishable_roIgGA3wwqLA-3P6takSmg_GhvGXquM";
const META_KEY = "lexicon-cloud-sync-v1";
const RECOVERY_KEY = "lexicon-cloud-recovery-v1";
const SCHEMA = 2;
const $ = id => document.getElementById(id);

// Normalize the order of JSON object keys, and treat selections and overrides
// as collections keyed by concept ID, not by their insertion order.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    const obj = Object.create(null);
    Object.keys(value).sort().forEach(k => { obj[k] = canonical(value[k]); });
    return obj;
  }
  return value;
}
function fingerprint(state) {
  const normalized = Object.assign({}, state, {
    interest: state.interest || {},
    selected: [...state.selected].sort(),
    overrides: [...state.overrides].sort((a,b) => a.id.localeCompare(b.id))
  });
  return JSON.stringify(canonical(normalized));
}
function empty(state) {
  return !state.overrides.length && !state.selected.length &&
    !Object.keys(state.progress).length && !Object.keys(state.confidence).length &&
    !Object.keys(state.importance).length && !Object.keys(state.interest || {}).length;
}
function readMeta() {
  try {
    const m = JSON.parse(localStorage.getItem(META_KEY) || "null");
    if(!m || typeof m.userId !== "string") return null;
    if(typeof m.snapshot==="string"){
      try{m.snapshot=fingerprint(JSON.parse(m.snapshot));}catch(_){m.snapshot=null;}
    }
    return m;
  } catch (_) { return null; }
}
function preserve(state, reason) {
  // A failed recovery write must stop a destructive replacement.
  let previous = [];
  const stored = localStorage.getItem(RECOVERY_KEY);
  if (stored) {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Histórico de recuperação inválido.");
    previous = parsed;
  }
  previous.unshift({savedAt:new Date().toISOString(), reason, state});
  localStorage.setItem(RECOVERY_KEY, JSON.stringify(previous.slice(0,3)));
}
function start(bridge) {
  if (!$("cloud-status")) return {changed() {}};
  let client, user = null, generation = 0, meta = readMeta(), busy = false, pending = false;
  let timer, conflict = null, loginBusy = false, ownerMismatch = false, localStale = false;
  const status = message => { $("cloud-status").textContent = message; };
  const state = () => bridge.get();
  const current = (id, token) => user && user.id === id && generation === token;
  const validRevision = value => Number.isSafeInteger(Number(value)) && Number(value) >= 1;
  const refresh = () => {
    $("cloud-login").hidden = !!user;
    $("cloud-account").hidden = !user;
    $("cloud-email-label").textContent = user ? (user.email || "Conta conectada") : "";
    $("cloud-submit").disabled = loginBusy || !client;
    $("cloud-logout").disabled = busy || loginBusy;
    $("cloud-sync-now").disabled = busy || !user || ownerMismatch || localStale;
    $("cloud-conflict").hidden = !conflict;
    $("cloud-use-local").disabled = busy;
    $("cloud-use-remote").disabled = busy;
  };
  function remember(id, row, s) {
    const next = {userId:id, revision:Number(row.revision), snapshot:fingerprint(s)};
    localStorage.setItem(META_KEY, JSON.stringify(next));
    meta = next;
  }
  function bindOwner(id) {
    if (meta && meta.userId !== id) return false;
    if (!meta) {
      meta = {userId:id, revision:0, snapshot:null};
      localStorage.setItem(META_KEY, JSON.stringify(meta));
    }
    return true;
  }
  function fail(error) {
    console.warn("[Lexicon Cloud]", error);
    status("Nuvem indisponível ou sincronização interrompida. Seus dados continuam neste navegador. " +
      (error && error.message ? error.message : ""));
  }
  function schedule(delay=500) {
    if (!user || ownerMismatch || localStale) return;
    clearTimeout(timer);
    timer = setTimeout(() => sync(), delay);
  }
  function pause() {
    localStale = true; clearTimeout(timer);
    status("Dados locais divergentes. Exporte um backup, inclusive cópias de recuperação, e recarregue a página.");
    refresh();
  }
  function changed() {
    if (!user) return;
    if (ownerMismatch || localStale) return;
    if (conflict) {
      status("Conflito pendente. As novas alterações permanecem locais até a resolução.");
      return;
    }
    status("Alterações locais salvas; aguardando sincronização…");
    schedule();
  }
  async function fetchRow(id) {
    const {data,error} = await client.from("lexicon_data")
      .select("data,schema_version,revision,updated_at").eq("user_id",id).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    if (![1,SCHEMA].includes(Number(data.schema_version)) || !validRevision(data.revision)) {
      throw new Error("Versão da nuvem incompatível. Atualize o Lexicon antes de continuar.");
    }
    return {...data, data:bridge.validate(data.data)};
  }
  async function insert(id,s) {
    const {data,error} = await client.from("lexicon_data")
      .insert({user_id:id, data:s, schema_version:SCHEMA, revision:1, updated_at:new Date().toISOString()})
      .select("revision").single();
    if (error && error.code === "23505") return null; // another device created it first
    if (error) throw error;
    return data;
  }
  async function update(id,row,s) {
    const {data,error} = await client.from("lexicon_data")
      .update({data:s, schema_version:SCHEMA, revision:Number(row.revision)+1, updated_at:new Date().toISOString()})
      .eq("user_id",id).eq("revision",row.revision).eq("schema_version",row.schema_version)
      .select("revision").maybeSingle();
    if (error) throw error;
    return data; // no row: a newer version won the race; never overwrite blindly
  }
  function showConflict(row) {
    conflict = row;
    status("Conflito: há alterações diferentes neste navegador e na nuvem. Nenhuma cópia foi apagada.");
    refresh();
  }
  function finishSaved(id,row,s) {
    remember(id,row,s);
    conflict = null;
    if (fingerprint(state()) !== fingerprint(s)) {
      pending = true;
      status("Novas alterações locais aguardam envio…");
    } else {
      status("Sincronizado · " + new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}));
    }
  }
  function pull(id,row) {
    const before = state();
    if (fingerprint(before) !== fingerprint(row.data)) {
      if (!empty(before)) preserve(before,"Antes de receber a versão da nuvem");
      bridge.apply(row.data);
    }
    finishSaved(id,row,row.data);
    if(Number(row.schema_version)!==SCHEMA)pending=true;
  }
  async function sync(force) {
    if (!client || !user || ownerMismatch || localStale) return;
    if (busy) { pending = true; return; }
    if (conflict && !force) return;
    busy = true; pending = false; refresh();
    const id = user.id, token = generation;
    try {
      if (!bridge.healthy()) { pause(); return; }
      if (!bindOwner(id)) throw new Error("Este navegador contém dados de outra conta.");
      status("Sincronizando…");
      const row = await fetchRow(id);
      if (!current(id,token) || localStale) return;
      if (!bridge.healthy()) { pause(); return; }
      const s = state(), localPrint = fingerprint(s);
      const last = meta && meta.userId === id ? meta.snapshot : null;
      if (!row) {
        if (meta && meta.revision > 0) {
          throw new Error("O registro da nuvem desapareceu. Os dados locais foram preservados; consulte o banco antes de recriá-lo.");
        }
        const saved = await insert(id,s);
        if (!current(id,token) || localStale) return;
        if (!saved) { pending = true; return; }
        finishSaved(id,saved,s);
      } else {
        const remotePrint = fingerprint(row.data);
        if (localPrint === remotePrint) {
          if(Number(row.schema_version)!==SCHEMA){
            const saved=await update(id,row,s);
            if(!current(id,token)||localStale)return;
            if(!saved){pending=true;return;}
            finishSaved(id,saved,s);
          }else finishSaved(id,row,s);
        }
        else if (force === "remote") {
          // The cloud could have changed since the conflict was displayed.
          if (!conflict || Number(row.revision) !== Number(conflict.revision)) {
            showConflict(row); return;
          }
          pull(id,row);
        } else if (force === "local") {
          if (!conflict || Number(row.revision) !== Number(conflict.revision)) {
            showConflict(row); return;
          }
          preserve(row.data,"Versão da nuvem antes da resolução manual");
          const saved = await update(id,row,s);
          if (!current(id,token) || localStale) return;
          if (!saved) { showConflict(await fetchRow(id) || row); return; }
          finishSaved(id,saved,s);
        } else if ((last !== null && localPrint === last) || (last === null && empty(s))) {
          pull(id,row);
        } else if (last !== null && remotePrint === last) {
          const saved = await update(id,row,s);
          if (!current(id,token) || localStale) return;
          if (!saved) { pending = true; return; }
          finishSaved(id,saved,s);
        } else {
          // First migration with two nonempty copies, or concurrent edits.
          showConflict(row);
        }
      }
    } catch (error) {
      if (current(id,token)) fail(error);
    } finally {
      busy = false; refresh();
      if (pending && !conflict && user && !localStale && !ownerMismatch) schedule(250);
    }
  }
  function setUser(session) {
    const next = session && session.user ? session.user : null;
    if ((user && user.id) === (next && next.id)) return;
    user = next; generation++; conflict = null; ownerMismatch = false;
    clearTimeout(timer);
    if (!user) status("Modo local · entre para sincronizar. Os dados permanecem neste navegador.");
    else {
      try {
        ownerMismatch = !bindOwner(user.id);
        if (ownerMismatch) status("Este navegador está associado a outra conta. Use outro perfil de navegador para não misturar os dados.");
        else if (localStale) status("Outra aba alterou os dados locais. Recarregue esta página antes de sincronizar.");
        else schedule(0);
      } catch (error) { ownerMismatch = true; fail(error); }
    }
    refresh();
  }
  $("cloud-login").addEventListener("submit",async e => {
    e.preventDefault();
    if (!client || loginBusy) return;
    loginBusy = true; refresh();
    try {
      status("Entrando…");
      const {data,error} = await client.auth.signInWithPassword({
        email:$("cloud-email").value.trim(), password:$("cloud-password").value
      });
      if (error) throw error;
      $("cloud-password").value = "";
      setUser(data.session);
    } catch (error) {
      status("Não foi possível entrar. Confira e-mail e senha. " + (error.message || ""));
    } finally { loginBusy = false; refresh(); }
  });
  $("cloud-logout").addEventListener("click",async () => {
    if (!client || busy) return;
    if (!confirm("Sair da conta? Seus dados pessoais continuam neste navegador. Exporte um backup antes de usar um computador compartilhado.")) return;
    loginBusy = true; refresh();
    try {
      const {error} = await client.auth.signOut({scope:"local"});
      if (error) throw error;
      setUser(null);
    } catch (error) { fail(error); }
    finally { loginBusy = false; refresh(); }
  });
  $("cloud-sync-now").addEventListener("click",() => { if (conflict) status("Resolva o conflito usando os botões abaixo."); else sync(); });
  $("cloud-local-copy").addEventListener("click",() => bridge.export(state(),"lexicon-backup-local.json"));
  $("cloud-remote-copy").addEventListener("click",() => { if(conflict) bridge.export(conflict.data,"lexicon-backup-nuvem.json"); });
  $("cloud-use-local").addEventListener("click",() => {
    if (conflict && confirm("Manter a versão local e substituir a versão da nuvem? A cópia anterior da nuvem será guardada neste navegador. Exporte as duas cópias antes.")) sync("local");
  });
  $("cloud-use-remote").addEventListener("click",() => {
    if (conflict && confirm("Usar a versão da nuvem? A versão local anterior será guardada neste navegador. Exporte as duas cópias antes.")) sync("remote");
  });
  $("cloud-recovery").addEventListener("click",() => {
    try {
      const backups = JSON.parse(localStorage.getItem(RECOVERY_KEY) || "[]").concat(JSON.parse(localStorage.getItem("lexicon-tab-recovery-v1") || "[]"));
      if (!backups.length) { status("Nenhuma cópia de recuperação registrada."); return; }
      bridge.download("lexicon-recuperacao.json",backups.map(b => ({savedAt:b.savedAt,reason:b.reason,backup:bridge.backup(b.state)})));
    } catch (error) { fail(error); }
  });
  window.addEventListener("online",() => schedule(0));
  window.addEventListener("focus",() => schedule(0));
  window.addEventListener("storage",e => {
    if (e.key === "lexicon-learning-pythonics-v2" || e.key === META_KEY) {
      localStale = true; clearTimeout(timer);
      status("Outra aba alterou os dados. Exporte eventuais alterações desta aba e recarregue antes de sincronizar.");
      refresh();
    }
  });
  setInterval(() => { if (!document.hidden) schedule(0); },30000);
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    status("Biblioteca da nuvem indisponível. O Lexicon funciona em modo local; recarregue quando houver conexão.");
    refresh(); return {changed,pause};
  }
  try {
    client = window.supabase.createClient(URL,PUBLIC_KEY);
    client.auth.onAuthStateChange((_event,session) => { setTimeout(() => setUser(session),0); });
    client.auth.getSession().then(({data,error}) => {
      if(error) fail(error); else setUser(data.session);
    }).catch(fail);
    status("Modo local · entre com sua conta para sincronizar.");
  } catch (error) { fail(error); }
  refresh();
  return {changed,pause};
}
window.LexiconSync = {start};
})();
