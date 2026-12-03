// BM_SONDA_WEBKIT_MARCADOR
// Sonda de recursos do WKWebView (Fase A2 do iOS). Sem dependências: cada teste devolve {status: ok|fail, detalhe}.
// O relatório sai por 3 canais, porque o console do WKWebView não é legível no runner: (1) POST para o ouvinte do runner (127.0.0.1, a rede do
// simulador é a do host), (2) localStorage (arquivo no contêiner do app, lido do host) e (3) a própria tela (captura com `simctl io screenshot`).
const PORTA = "8765";
const resultados = [];
const registrar = (id, status, detalhe) => resultados.push({ id, status, detalhe: String(detalhe ?? "") });
async function teste(id, fn) {
  try {
    const r = await Promise.race([fn(), new Promise((_, rej) => setTimeout(() => rej(new Error("tempo esgotado (8 s)")), 8000))]);
    registrar(id, r?.status ?? "ok", r?.detalhe ?? "");
  } catch (e) {
    registrar(id, "fail", `${e?.name || "Erro"}: ${e?.message || e}`);
  }
}
const sim = (v, detalhe) => ({ status: v ? "ok" : "fail", detalhe });
const AC = window.AudioContext || window.webkitAudioContext;

async function sondar() {
  registrar("ambiente.userAgent", "ok", navigator.userAgent);
  registrar("ambiente.origem", "ok", `${location.href}`);
  await teste("contexto seguro (tauri://localhost)", () => sim(window.isSecureContext, `isSecureContext=${window.isSecureContext}, protocolo ${location.protocol}`));
  await teste("Cache API (chave https://)", async () => {
    if (!("caches" in window)) return { status: "fail", detalhe: "window.caches ausente" };
    const c = await caches.open("sonda");
    await c.put("https://exemplo.invalid/x", new Response("abc"));
    const t = await (await c.match("https://exemplo.invalid/x")).text();
    await caches.delete("sonda");
    return sim(t === "abc", "open/put/match/delete com URL https");
  });
  await teste("Cache API (chave relativa = tauri://)", async () => {
    const c = await caches.open("sonda2");
    try {
      await c.put("/x", new Response("abc"));
      return { status: "ok", detalhe: "aceitou" };
    } finally {
      await caches.delete("sonda2");
    }
  });
  await teste("IndexedDB", async () => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open("sonda", 1); r.onupgradeneeded = () => r.result.createObjectStore("k"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    await new Promise((res, rej) => { const t = db.transaction("k", "readwrite"); t.objectStore("k").put(new Blob(["abc"]), "b"); t.oncomplete = res; t.onerror = () => rej(t.error); });
    db.close();
    indexedDB.deleteDatabase("sonda");
    return { status: "ok", detalhe: "gravou um Blob" };
  });
  await teste("navigator.storage (persist / estimate)", async () => {
    if (!navigator.storage) return { status: "fail", detalhe: "navigator.storage ausente" };
    const est = navigator.storage.estimate ? await navigator.storage.estimate() : null;
    const p = navigator.storage.persist ? await navigator.storage.persist() : "sem persist()";
    return { status: "ok", detalhe: `persist=${p}; quota=${est?.quota ?? "?"}; uso=${est?.usage ?? "?"}` };
  });
  await teste("MediaRecorder (existência)", () => sim(typeof MediaRecorder !== "undefined", typeof MediaRecorder));
  for (const t of ["audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/mp4;codecs=mp4a.40.2", "audio/aac", "audio/wav"]) {
    await teste(`MediaRecorder.isTypeSupported(${t})`, () => (typeof MediaRecorder === "undefined" ? { status: "fail", detalhe: "sem MediaRecorder" } : sim(MediaRecorder.isTypeSupported(t), "")));
  }
  await teste("getUserMedia (existência)", () => sim(!!navigator.mediaDevices?.getUserMedia, `mediaDevices=${!!navigator.mediaDevices}; isSecureContext=${window.isSecureContext}; webkitGetUserMedia=${typeof navigator.webkitGetUserMedia}`));
  await teste("mediaDevices (diagnóstico)", () => {
    const nomes = (o) => Object.getOwnPropertyNames(o).filter((n) => /media|device|mic|capture|rtc/i.test(n)).join(",");
    const d = [
      `"mediaDevices" in navigator=${"mediaDevices" in navigator}`,
      `typeof MediaDevices=${typeof MediaDevices}`,
      `typeof MediaStream=${typeof MediaStream}`,
      `typeof RTCPeerConnection=${typeof RTCPeerConnection}`,
      `Navigator.prototype[${nomes(Object.getPrototypeOf(navigator))}]`,
      `protocolo=${location.protocol}`,
    ].join("; ");
    return { status: "ok", detalhe: d };
  });
  await teste("AudioContext", async () => {
    if (!AC) return { status: "fail", detalhe: "sem AudioContext" };
    const ctx = new AC();
    const d = `state=${ctx.state}, sampleRate=${ctx.sampleRate}`;
    await ctx.close();
    return { status: "ok", detalhe: d };
  });
  await teste("AudioWorklet", async () => {
    if (!AC) return { status: "fail", detalhe: "sem AudioContext" };
    const ctx = new AC();
    try {
      if (!ctx.audioWorklet) return { status: "fail", detalhe: "ctx.audioWorklet ausente" };
      const url = URL.createObjectURL(new Blob(["registerProcessor('p', class extends AudioWorkletProcessor { process(){ return true } })"], { type: "text/javascript" }));
      try {
        await ctx.audioWorklet.addModule(url);
      } finally {
        URL.revokeObjectURL(url);
      }
      new AudioWorkletNode(ctx, "p");
      return { status: "ok", detalhe: "addModule(blob:) e AudioWorkletNode" };
    } finally {
      await ctx.close();
    }
  });
  await teste("WebAssembly", () => sim(typeof WebAssembly === "object", typeof WebAssembly));
  await teste("WebAssembly SIMD", () => {
    // módulo mínimo com v128.const: validate() devolve false se o motor não tem SIMD
    const bytes = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 22, 1, 20, 0, 253, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 11]);
    return sim(WebAssembly.validate(bytes), "WebAssembly.validate(v128.const)");
  });
  await teste("navigator.audioSession", () => {
    if (!("audioSession" in navigator)) return { status: "fail", detalhe: "navigator.audioSession ausente" };
    const antes = navigator.audioSession.type;
    navigator.audioSession.type = "playback";
    return { status: "ok", detalhe: `type inicial=${antes}; depois de gravar 'playback'=${navigator.audioSession.type}` };
  });
  await teste("navigator.share (existência)", () => sim(typeof navigator.share === "function", typeof navigator.share));
  await teste("navigator.canShare({files})", () => {
    if (typeof navigator.canShare !== "function") return { status: "fail", detalhe: "canShare ausente" };
    return sim(navigator.canShare({ files: [new File(["abc"], "a.txt", { type: "text/plain" })] }), "arquivo de texto");
  });
  await teste("Screen Wake Lock", async () => {
    if (!("wakeLock" in navigator)) return { status: "fail", detalhe: "navigator.wakeLock ausente" };
    try {
      const w = await navigator.wakeLock.request("screen");
      await w.release();
      return { status: "ok", detalhe: "request/release" };
    } catch (e) {
      return { status: "fail", detalhe: `existe, mas request() falhou: ${e.name}: ${e.message}` };
    }
  });
  await teste("OfflineAudioContext", () => sim(typeof OfflineAudioContext !== "undefined" || typeof webkitOfflineAudioContext !== "undefined", ""));
  await teste("Web Worker (blob:)", () => new Promise((res, rej) => {
    const url = URL.createObjectURL(new Blob(["postMessage(1)"], { type: "text/javascript" }));
    const w = new Worker(url);
    URL.revokeObjectURL(url);
    w.onmessage = () => { w.terminate(); res({ status: "ok", detalhe: "" }); };
    w.onerror = (e) => rej(new Error(e.message || "erro no worker"));
  }));
  await teste("IPC do Tauri: invoke('plugin:app|version')", async () => {
    const t = window.__TAURI__;
    if (!t?.core?.invoke) return { status: "fail", detalhe: "window.__TAURI__.core.invoke ausente (withGlobalTauri?)" };
    return { status: "ok", detalhe: `versão do app=${await t.core.invoke("plugin:app|version")}` };
  });
  await teste("fetch ao host (127.0.0.1)", async () => {
    const r = await fetch(`http://127.0.0.1:${PORTA}/ping`);
    return sim(r.ok, `HTTP ${r.status}`);
  });
}

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
async function finalizar() {
  const json = JSON.stringify({ quando: new Date().toISOString(), resultados });
  let local = "localStorage ok";
  try { localStorage.setItem("bm-sonda-relatorio", json); } catch (e) { local = `localStorage falhou: ${e}`; }
  document.getElementById("tabela").innerHTML = resultados.map((r) => `<tr><td>${esc(r.id)}</td><td class="${r.status}">${r.status}</td><td>${esc(r.detalhe)}</td></tr>`).join("");
  let envio;
  try {
    const r = await fetch(`http://127.0.0.1:${PORTA}/relatorio`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: json });
    envio = `POST ${r.status}`;
  } catch (e) {
    envio = `POST falhou: ${e.name}: ${e.message}`;
  }
  document.getElementById("estado").textContent = `pronto (${resultados.length} itens); ${local}; ${envio}`;
}

sondar().then(finalizar, (e) => { registrar("sonda", "fail", String(e)); finalizar(); });
