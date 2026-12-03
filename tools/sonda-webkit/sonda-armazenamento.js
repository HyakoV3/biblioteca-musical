// BM_SONDA_WEBKIT_MARCADOR
// Sondas de contexto seguro e armazenamento (Cache API, IndexedDB, navigator.storage).
async function cacheComChaveHttps() {
  if (!("caches" in window)) return falha("window.caches ausente");
  const c = await caches.open("sonda");
  await c.put("https://exemplo.invalid/x", new Response("abc"));
  const t = await (await c.match("https://exemplo.invalid/x")).text();
  await caches.delete("sonda");
  return sim(t === "abc", "open/put/match/delete com URL https");
}
async function cacheComChaveRelativa() {
  const c = await caches.open("sonda2");
  try {
    await c.put("/x", new Response("abc"));
    return ok("aceitou");
  } finally {
    await caches.delete("sonda2");
  }
}
const abrirBanco = () => new Promise((res, rej) => {
  const r = indexedDB.open("sonda", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("k");
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const gravarBlob = (db) => new Promise((res, rej) => {
  const t = db.transaction("k", "readwrite");
  t.objectStore("k").put(new Blob(["abc"]), "b");
  t.oncomplete = res;
  t.onerror = () => rej(t.error);
});
async function indexedDb() {
  const db = await abrirBanco();
  await gravarBlob(db);
  db.close();
  indexedDB.deleteDatabase("sonda");
  return ok("gravou um Blob");
}
async function armazenamentoDoNavegador() {
  if (!navigator.storage) return falha("navigator.storage ausente");
  const est = navigator.storage.estimate ? await navigator.storage.estimate() : null;
  const p = navigator.storage.persist ? await navigator.storage.persist() : "sem persist()";
  return ok(`persist=${p}; quota=${est?.quota ?? "?"}; uso=${est?.usage ?? "?"}`);
}

const SONDAS_ARMAZENAMENTO = [
  ["contexto seguro (tauri://localhost)", () => sim(window.isSecureContext, `isSecureContext=${window.isSecureContext}, protocolo ${location.protocol}`)],
  ["Cache API (chave https://)", cacheComChaveHttps],
  ["Cache API (chave relativa = tauri://)", cacheComChaveRelativa],
  ["IndexedDB", indexedDb],
  ["navigator.storage (persist / estimate)", armazenamentoDoNavegador],
];
