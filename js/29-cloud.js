/* Empire of Coins © 2026 milkhunt3r. All rights reserved. */
/* =====================================================================
   ☁️ CLOUD SAVE (Supabase): optional Google login; your progress is copied to your account.
   · Playing without an account works exactly as before (the save stays in this browser).
   · Signed in: the browser save stays the main copy, and it is uploaded to the cloud about once a minute
     (and when the tab is hidden). Painting pictures are not uploaded: on another device kept paintings show the original.
   · On start (and after logging in) the cloud save is compared with this device:
       - no cloud save yet            → this device's progress is uploaded
       - only this device changed      → uploaded
       - only the cloud changed (another device played) → the cloud save is loaded
       - both changed                  → the player chooses which one to keep
     Uploads only overwrite the cloud copy this device last saw (saved_at), so two devices never silently
     overwrite each other.
   · Database: table public.saves (user_id, data, saved_at), Row Level Security: each player only reaches
     their own row. Account deletion: rpc delete_my_account() (see supabase-setup.sql).
   ===================================================================== */
const CLOUD_URL = "https://wxgbjblreysikhwngclb.supabase.co";
const CLOUD_KEY = "sb_publishable_ye9UrsqgQDIqlkR03IVoKg_QSpSX1gu";   // publishable key: safe in the page (RLS protects the data)
const CLOUD_LIB = "assets/lib/supabase-2.120.0.js";   // 🔒 a fixed, checked copy of @supabase/supabase-js shipped with the game (no outside CDN). To upgrade: add the new file with its version in the name and change this line.
const CLOUD_EVERY = 60000;
const CLOUD_META = "eoc-cloud", LOCAL_AT = "eoc-local-at", LOCAL_GRACE = 15000;

const cloud = { sb: null, user: null, status: "loading", lastAt: 0, busy: false, dirty: false, ready: false,
  inflight: null,     // the upload in progress (others wait for it instead of being dropped)
  syncing: false,     // comparing with the cloud after login: no uploads until that is decided
  conflict: false,    // waiting for the player to choose a save: no automatic uploads
  loading: false };   // the cloud save is being loaded (page about to reload): nothing may change the sync record
const cloudMeta = () => { try { return JSON.parse(localStorage.getItem(CLOUD_META) || "null"); } catch (e) { return null; } };
const setCloudMeta = (m) => { try { m ? localStorage.setItem(CLOUD_META, JSON.stringify(m)) : localStorage.removeItem(CLOUD_META); } catch (e) {} };
const localAt = () => Number(localStorage.getItem(LOCAL_AT)) || 0;
const CLOUD_SAVE_MAX = 900000;   // characters; the database allows 1,000,000 bytes (a busy save is ~90 KB)
const localAtStart = localAt();      // when this device last saved BEFORE this page load (the game saves again right after starting)
const hadLocalAt = localAtStart > 0;  // false on a brand-new device (or before this feature)

// every write of the browser save marks the cloud copy as out of date
const _saveGameLocal = storage.saveGame;
storage.saveGame = (progress) => {
  _saveGameLocal(progress);
  try { localStorage.setItem(LOCAL_AT, String(Date.now())); } catch (e) {}
  cloud.dirty = true;
};

// a short summary of a save, to choose between two of them
function saveSummary(p) {
  const money = Number(p && p.money) || 0, prest = (p && p.legacy && p.legacy.count) || 0;
  const biz = (p && p.companies && p.companies.length) || 0, ach = p && p.achievements ? Object.keys(p.achievements).length : 0;
  return `💰 ${fmt(money)} · ⭐ ${prest}/4 · 🏢 ${biz} · 🏆 ${ach}`;
}
const whenText = (ms) => ms ? new Date(ms).toLocaleString(LANG === "es" ? "es-ES" : undefined, { dateStyle: "medium", timeStyle: "short" }) : "–";
// a brand-new game on this device (nothing worth keeping)
const localIsFresh = () => !hadLocalAt && !(state.legacy && state.legacy.count) && state.companies.length === 0 && state.money < 10000;

async function cloudFetch() {
  const { data, error } = await cloud.sb.from("saves").select("data, saved_at, updated_at").eq("user_id", cloud.user.id).maybeSingle();
  if (error) throw error;
  return data;   // null when there is no cloud save yet
}
// upload this device's progress; `force` overwrites whatever the cloud has
// ⏱️ one upload at a time: a second request waits for the running one and then runs (it is never silently dropped)
function cloudUpload(force) {
  if (cloud.inflight) return cloud.inflight.then(() => cloudUpload(force));
  cloud.inflight = cloudUploadNow(force).finally(() => { cloud.inflight = null; });
  return cloud.inflight;
}
async function cloudUploadNow(force) {
  if (!cloud.user || !tabActive || cloud.loading || cloud.syncing) return false;   // only the tab that plays uploads (js/01-tabs.js)
  if (cloud.conflict && !force) return false;                                         // the player is choosing a save
  cloud.busy = true;
  try {
    flushSave();
    // snapshot: exactly what is uploaded, and the local save time it matches (saves made during the upload stay "not uploaded")
    const sentAt = localAt(), progress = splitState(state).progress, now = Date.now(), meta = cloudMeta();
    const known = meta && meta.user === cloud.user.id ? meta.cloudAt : null;
    let ok = false;
    if (JSON.stringify(progress).length > CLOUD_SAVE_MAX) throw new Error("save too big");   // the database refuses it anyway (docs/supabase-saves-limits.sql)
    if (force || known == null) {
      const { error } = await cloud.sb.from("saves").upsert({ user_id: cloud.user.id, data: { ...progress, _sig: saveSign(progress) }, saved_at: now });
      if (error) throw error;
      ok = true;
    } else {
      const { data, error } = await cloud.sb.from("saves").update({ data: { ...progress, _sig: saveSign(progress) }, saved_at: now })
        .eq("user_id", cloud.user.id).eq("saved_at", known).select("saved_at");
      if (error) throw error;
      ok = data && data.length > 0;
      if (!ok) {   // the cloud copy changed on another device since we last saw it: let the player choose
        const row = await cloudFetch();
        if (row) { cloudConflict(row); return false; }
        return cloudUploadNow(true);
      }
    }
    if (cloud.loading || !tabActive) return false;   // the page is switching saves or tabs: leave the sync record alone
    setCloudMeta({ user: cloud.user.id, cloudAt: now, localAt: sentAt });
    cloud.lastAt = now; cloud.status = "ok";
    if (localAt() === sentAt) cloud.dirty = false;   // anything saved during the upload goes up next time
    return true;
  } catch (e) {
    console.warn("Cloud save failed:", e);
    cloud.status = "error";
    return false;
  } finally { cloud.busy = false; updateCloudUi(); }
}
// 🔐 a cloud save must carry the game's signature (saves uploaded before signatures existed are still accepted)
const CLOUD_SIG_FROM = Date.parse("2026-11-25T00:00:00Z");
function cloudRowOk(row) {
  if (!row || !row.data || typeof row.data !== "object") return false;
  if (row.data._sig) return row.data._sig === saveSign(row.data);
  return !!row.updated_at && Date.parse(row.updated_at) < CLOUD_SIG_FROM;
}
// replace this device's save with the cloud one and restart
function cloudLoad(row) {
  if (!cloudRowOk(row)) {   // changed outside the game: keep this device's progress and put it back in the cloud
    cloud.conflict = false;
    showModal(`<h2>${acI("warning")}Your cloud save couldn't be loaded</h2><p>The cloud save was changed outside the game, so it was not loaded. This device's progress is kept and saved to the cloud again.</p>
      <div class="row" style="justify-content:center"><button class="btn big" data-modal="close">OK</button></div>`);
    cloudUpload(true);
    return;
  }
  cloud.loading = true; cloud.conflict = false;
  stopSaving = true;
  _saveGameLocal(row.data);
  try { localStorage.setItem(LOCAL_AT, String(Date.now())); } catch (e) {}
  setCloudMeta({ user: cloud.user.id, cloudAt: row.saved_at, localAt: localAt() });
  showModal(`<h2>${acI("cloud")}Loading your cloud save…</h2>`);
  setTimeout(() => location.reload(), 300);
}
function cloudConflict(row) {
  if (cloud.loading) return;
  cloud.conflict = true;
  const local = splitState(state).progress;
  showModal(`<h2>${acI("cloud")}Which progress do you want to keep?</h2>
    <p>Your cloud save and this device have different progress.</p>
    <div class="cloudPick">
      <button class="btn big" data-cloudpick="cloud"><b>${acI("cloud")}Cloud save</b><small>${saveSummary(row.data)}</small><small>Saved ${whenText(row.saved_at)}</small></button>
      <button class="btn big ghost" data-cloudpick="device"><b>${acI("device")}This device</b><small>${saveSummary(local)}</small><small>Saved ${whenText(localAt())}</small></button>
    </div>
    <p class="muted">The other one is replaced.</p>`);
  $("modalBox").querySelector('[data-cloudpick="cloud"]').onclick = () => cloudLoad(row);
  $("modalBox").querySelector('[data-cloudpick="device"]').onclick = () => { cloud.conflict = false; hideModal(); cloudUpload(true); };
}
// after a session starts: compare the cloud save with this device
async function cloudSync() {
  if (!tabActive) { setTimeout(cloudSync, 2000); return; }   // a second tab waits until it plays
  if (cloud.syncing) return;
  if (cloud.inflight) await cloud.inflight.catch(() => {});
  cloud.syncing = true;
  let next = null;   // what to do once the comparison is finished
  try {
    const row = await cloudFetch(), meta = cloudMeta(), same = meta && meta.user === cloud.user.id;
    const mine = same && !meta.out;   // after a sign-out the device played as a guest: not the account's progress any more
    const untouched = same && localAtStart <= meta.localAt + LOCAL_GRACE;   // nothing played since the last sync / sign-out
    if (!row) next = () => cloudUpload(true);
    else if (same && meta.out && untouched) {   // signed out and back in without playing in between
      if (row.saved_at === meta.cloudAt) { setCloudMeta({ user: cloud.user.id, cloudAt: meta.cloudAt, localAt: meta.localAt }); cloud.lastAt = row.saved_at; cloud.status = "ok"; }
      else next = () => cloudLoad(row);
    }
    else if (mine && row.saved_at === meta.cloudAt) { if (localAt() > meta.localAt) next = () => cloudUpload(); else { cloud.lastAt = row.saved_at; cloud.status = "ok"; } }
    // only the cloud changed (a few seconds of saves right after the last upload, e.g. when closing the tab, don't count)
    else if ((mine && untouched) || localIsFresh()) next = () => cloudLoad(row);
    else next = () => cloudConflict(row);
  } catch (e) { console.warn("Cloud sync failed:", e); cloud.status = "error"; }
  finally { cloud.syncing = false; updateCloudUi(); }
  if (next) next();
}

function cloudSignIn() {
  if (!cloud.sb) return showNotice("☁️ The cloud service can't be reached right now.");
  if (Date.now() - (cloud.signInAt || 0) < 5000) return;   // one login at a time (no repeated clicks)
  cloud.signInAt = Date.now();
  save(); flushSave();
  // prompt=select_account: Google always shows its account list, so you can switch to another Google account
  cloud.sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } } });
}
async function cloudSignOut() {
  if (cloud.dirty) await cloudUpload();
  // 👤 from now on this device plays as a guest: its progress no longer belongs to the account, so the next login
  // never uploads it by itself (it asks which progress to keep if the guest game changed)
  const meta = cloudMeta();
  if (meta && cloud.user && meta.user === cloud.user.id) setCloudMeta({ ...meta, out: true });
  await cloud.sb.auth.signOut();
  cloud.user = null; cloud.status = "out";
  showNotice("☁️ Signed out. Playing on here as a guest won't change your account's cloud save.");
  updateCloudUi();
}
function cloudDeleteAsk() {
  showModal(`<h2>${acI("reset")}Delete your account?</h2>
    <p>This deletes your account and your <b>cloud save</b> for good.</p>
    <p class="muted">The progress on this device stays (you can keep playing without an account).</p>
    <div class="row"><button class="btn ghost big" data-modal="close">Cancel</button>
      <button class="btn big dangerBtn" id="cloudDelYes">Yes, delete my account</button></div>`);
  $("cloudDelYes").onclick = async () => {
    const { error } = await cloud.sb.rpc("delete_my_account");
    if (error) { console.warn(error); return showNotice("❌ Could not delete the account. Try again later."); }
    await cloud.sb.auth.signOut();
    setCloudMeta(null);
    cloud.user = null; cloud.status = "out";
    hideModal(); showNotice("🗑️ Your account and cloud save were deleted."); updateCloudUi();
  };
}

// ---------- UI: the ⚙️ Settings account rows and the main menu badge ----------
function cloudRowsHtml(inSettings) {   // inSettings: the ⚙️ Settings copy also gets a "Sync now" button
  const icon = '<svg viewBox="0 0 24 24"><path d="M19 18H6.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5A3.8 3.8 0 0 1 19 18z"/></svg>';
  const r = (k, text, extra = "") => `<button class="orRow" data-cloud="${k}">${icon}<span class="grow">${text}</span>${extra}</button>`;
  if (!cloud.sb) return `<div class="orRow off">${icon}<span class="grow">Cloud save</span><span class="orSoon">${cloud.status === "loading" ? "Connecting…" : "Not available"}</span></div>`;
  if (!cloud.user) return r("in", `<span class="gIcon">G</span>Sign in with Google`, `<span class="orSoon">Cloud save</span>`) +
    `<div class="guestWarn">${acI("warning")}Playing as a guest: ${GUEST_WARN}</div>`;
  const st = cloud.status === "error" ? acI("warning") + "Last upload failed" : cloud.lastAt ? `Saved ${whenText(cloud.lastAt)}` : "…";
  return `<div class="orRow cloudInfo">${icon}<span class="grow"><b data-noi18n>${escapeHtml(cloud.user.email || "Google account")}</b><small id="cloudSt">${st}</small></span></div>` +
    `<div class="cloudBtns">${inSettings ? `<button data-cloud="now">${acI("cloud")}<span>Sync now</span></button>` : ""}<button data-cloud="out">Sign out</button><button data-cloud="del" class="danger">Delete account</button></div>`;
}
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function updateCloudUi() {
  const box = $("cloudRows");
  if (box) box.innerHTML = cloudRowsHtml();
  const box2 = $("orCloud");   // ⚙️ Settings copy
  if (box2) box2.innerHTML = cloudRowsHtml(true);
  const b = $("menuAccount");
  // main menu corner: who you are and whether the cloud copy is safe
  if (b) b.innerHTML = !cloud.sb ? "" : cloud.user
    ? `${acI("cloud")}${escapeHtml((cloud.user.user_metadata && cloud.user.user_metadata.name) || cloud.user.email || "")}` +
      (cloud.status === "error" || cloud.conflict ? `<small class="warn">${acI("warning")}${LANG === "es" ? "Falló el guardado en la nube" : "Cloud save failed"}</small>` : `<small>${LANG === "es" ? "✓ Guardado en la nube" : "✓ Saved to cloud"}${cloud.lastAt ? ` · ${new Date(cloud.lastAt).toLocaleTimeString(LANG === "es" ? "es-ES" : undefined, { hour: "2-digit", minute: "2-digit" })}` : ""}</small>`)
    : `<span class="gIcon">G</span>${LANG === "es" ? "Inicia sesión para guardar" : "Sign in to save"}<small class="warn">${LANG === "es" ? "Invitado: guardado solo en este dispositivo" : "Guest: saved on this device only"}</small>`;
  if (b) b.hidden = !cloud.sb;
}
// the account rows live on the 👤 Profile page (js/37-profile.js), not in ⚙️ Settings
$("modalBox").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cloud]"); if (!b) return;
  const k = b.dataset.cloud;
  if (k === "in") cloudSignIn();
  if (k === "out") cloudSignOut();
  if (k === "del") cloudDeleteAsk();
  if (k === "now") {
    if (cloud.conflict) return cloudSync();   // still undecided: show the choice again
    cloud.dirty = true;
    cloudUpload().then(ok => { if (!cloud.conflict) showNotice(ok ? "☁️ Saved to the cloud." : "❌ Cloud save failed. Your progress is still saved on this device."); });
  }
});
$("menuCorner").insertAdjacentHTML("beforeend", `<button id="menuAccount" hidden data-noi18n></button>`);
setInterval(() => { if (!$("mainMenu").hidden) updateCloudUi(); }, 5000);   // keep the corner status fresh while the menu is open
$("menuAccount").addEventListener("click", () => { if (!cloud.user) return cloudSignIn(); closeMenu(); showView("profile"); });

// 👤 Playing as a guest: pressing ▶ Play without being signed in asks once (until "don't ask again" is ticked)
const GUEST_WARN = "your progress is saved only in this browser. It can be lost if you clear your browsing data, play in a private window or switch to another device.";
const GUEST_OK = "eoc-guest-ok";
let guestAsked = false;   // ask at most once per visit
$("mainMenu").addEventListener("click", (e) => {
  const b = e.target.closest('[data-menu="play"]');
  if (!b || !cloud.sb || cloud.user || guestAsked || localStorage.getItem(GUEST_OK)) return;
  e.stopPropagation();   // don't start yet: ask first
  guestAsked = true;
  showModal(`<h2>${acI("cloud")}Keep your progress safe</h2>
    <p>Sign in with Google to save your progress in the cloud and play on any device.</p>
    <p class="guestWarn">${acI("warning")}As a guest, ${GUEST_WARN}</p>
    <div class="cloudPick">
      <button class="btn big" id="guestSignIn"><span class="gIcon">G</span>Sign in with Google</button>
      <button class="btn big ghost" id="guestPlay">Play as guest</button>
    </div>
    <label class="guestAgain"><input type="checkbox" id="guestNoAsk"> Don't ask again on this device</label>`);
  $("guestSignIn").onclick = () => { hideModal(); cloudSignIn(); };
  $("guestPlay").onclick = () => {
    if ($("guestNoAsk").checked) try { localStorage.setItem(GUEST_OK, "1"); } catch (err) {}
    hideModal(); closeMenu();
  };
}, true);

// ---------- start: load the Supabase library (the game works without it) ----------
function cloudStart() {
  if (typeof window.supabase === "undefined" || !window.supabase.createClient) { cloud.status = "off"; return updateCloudUi(); }
  cloud.sb = window.supabase.createClient(CLOUD_URL, CLOUD_KEY, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } });
  cloud.status = "out";
  cloud.sb.auth.onAuthStateChange((event, session) => {
    const u = session && session.user;
    if (u && (!cloud.user || cloud.user.id !== u.id)) {
      cloud.user = u;
      if (/[?&]code=/.test(location.search)) history.replaceState(null, "", location.pathname);   // tidy the address after the Google login
      setTimeout(cloudSync, 0);
    }
    if (!u) cloud.user = null;
    updateCloudUi();
  });
  updateCloudUi();
}
(function loadCloudLib() {
  const s = document.createElement("script");
  s.src = CLOUD_LIB; s.async = true;
  s.onload = cloudStart;
  s.onerror = () => { cloud.status = "off"; updateCloudUi(); };
  document.head.appendChild(s);
})();
const cloudAuto = () => cloud.user && cloud.dirty && !stopSaving && !cloud.conflict && !cloud.syncing && !cloud.inflight;
setInterval(() => { if (cloudAuto()) cloudUpload(); }, CLOUD_EVERY);
document.addEventListener("visibilitychange", () => { if (document.hidden && cloudAuto()) cloudUpload(); });
