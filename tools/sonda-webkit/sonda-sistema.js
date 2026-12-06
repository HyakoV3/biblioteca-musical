// BM_SONDA_WEBKIT_MARCADOR
// Sondas do sistema (compartilhar, Wake Lock, Worker, IPC do Tauri, fetch ao host).
const offlineAudio = () => sim(typeof OfflineAudioContext !== "undefined" || typeof webkitOfflineAudioContext !== "undefined", "");
function compartilharArquivos() {
  if (typeof navigator.canShare !== "function") return falha("canShare ausente");
  const arquivo = new File(["abc"], "a.txt", { type: "text/plain" });
  return sim(navigator.canShare({ files: [arquivo] }), "arquivo de texto");
}
async function wakeLock() {
  if (!("wakeLock" in navigator)) return falha("navigator.wakeLock ausente");
  try {
    const w = await navigator.wakeLock.request("screen");
    await w.release();
    return ok("request/release");
  } catch (e) {
    return falha(`existe, mas request() falhou: ${e.name}: ${e.message}`);
  }
}
const workerDeBlob = () => new Promise((res, rej) => {
  const url = URL.createObjectURL(new Blob(["postMessage(1)"], { type: "text/javascript" }));
  const w = new Worker(url);
  URL.revokeObjectURL(url);
  w.onmessage = () => { w.terminate(); res(ok("")); };
  w.onerror = (e) => rej(new Error(e.message || "erro no worker"));
});
async function ipcDoTauri() {
  const t = window.__TAURI__;
  if (!t?.core?.invoke) return falha("window.__TAURI__.core.invoke ausente (withGlobalTauri?)");
  return ok(`versão do app=${await t.core.invoke("plugin:app|version")}`);
}
async function fetchAoHost() {
  const r = await fetch(`http://127.0.0.1:${PORTA}/ping`);
  return sim(r.ok, `HTTP ${r.status}`);
}

const SONDAS_SISTEMA = [
  ["navigator.share (existência)", () => sim(typeof navigator.share === "function", typeof navigator.share)],
  ["navigator.canShare({files})", compartilharArquivos],
  ["Screen Wake Lock", wakeLock],
  ["OfflineAudioContext", offlineAudio],
  ["Web Worker (blob:)", workerDeBlob],
  ["IPC do Tauri: invoke('plugin:app|version')", ipcDoTauri],
  ["fetch ao host (127.0.0.1)", fetchAoHost],
];
