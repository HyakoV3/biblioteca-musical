// BM_SONDA_WEBKIT_MARCADOR
// Sondas de gravação e áudio (MediaRecorder, getUserMedia, AudioContext, AudioWorklet, WebAssembly, audioSession).
const TIPOS_DE_GRAVACAO = ["audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/mp4;codecs=mp4a.40.2", "audio/aac", "audio/wav"];
const tipoDeGravacao = (tipo) => () => (typeof MediaRecorder === "undefined" ? falha("sem MediaRecorder") : sim(MediaRecorder.isTypeSupported(tipo), ""));
const getUserMediaExiste = () => sim(!!navigator.mediaDevices?.getUserMedia, `mediaDevices=${!!navigator.mediaDevices}; isSecureContext=${window.isSecureContext}; webkitGetUserMedia=${typeof navigator.webkitGetUserMedia}`);
function mediaDevicesDiagnostico() {
  const nomes = (o) => Object.getOwnPropertyNames(o).filter((n) => /media|device|mic|capture|rtc/i.test(n)).join(",");
  return ok([
    `"mediaDevices" in navigator=${"mediaDevices" in navigator}`,
    `typeof MediaDevices=${typeof MediaDevices}`,
    `typeof MediaStream=${typeof MediaStream}`,
    `typeof RTCPeerConnection=${typeof RTCPeerConnection}`,
    `Navigator.prototype[${nomes(Object.getPrototypeOf(navigator))}]`,
    `protocolo=${location.protocol}`,
  ].join("; "));
}
async function audioContext() {
  if (!AC) return falha("sem AudioContext");
  const ctx = new AC();
  const d = `state=${ctx.state}, sampleRate=${ctx.sampleRate}`;
  await ctx.close();
  return ok(d);
}
const FONTE_DO_WORKLET = "registerProcessor('p', class extends AudioWorkletProcessor { process(){ return true } })";
async function carregarWorklet(ctx) {
  const url = URL.createObjectURL(new Blob([FONTE_DO_WORKLET], { type: "text/javascript" }));
  try {
    await ctx.audioWorklet.addModule(url);
  } finally {
    URL.revokeObjectURL(url);
  }
  new AudioWorkletNode(ctx, "p");
  return ok("addModule(blob:) e AudioWorkletNode");
}
async function audioWorklet() {
  if (!AC) return falha("sem AudioContext");
  const ctx = new AC();
  try {
    return ctx.audioWorklet ? await carregarWorklet(ctx) : falha("ctx.audioWorklet ausente");
  } finally {
    await ctx.close();
  }
}
// módulo mínimo com v128.const: validate() devolve false se o motor não tem SIMD
const MODULO_SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 22, 1, 20, 0, 253, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 11]);
const wasmSimd = () => sim(WebAssembly.validate(MODULO_SIMD), "WebAssembly.validate(v128.const)");
function sessaoDeAudio() {
  if (!("audioSession" in navigator)) return falha("navigator.audioSession ausente");
  const antes = navigator.audioSession.type;
  navigator.audioSession.type = "playback";
  return ok(`type inicial=${antes}; depois de gravar 'playback'=${navigator.audioSession.type}`);
}


const SONDAS_AUDIO = [
  ["MediaRecorder (existência)", () => sim(typeof MediaRecorder !== "undefined", typeof MediaRecorder)],
  ...TIPOS_DE_GRAVACAO.map((tipo) => [`MediaRecorder.isTypeSupported(${tipo})`, tipoDeGravacao(tipo)]),
  ["getUserMedia (existência)", getUserMediaExiste],
  ["mediaDevices (diagnóstico)", mediaDevicesDiagnostico],
  ["AudioContext", audioContext],
  ["AudioWorklet", audioWorklet],
  ["WebAssembly", () => sim(typeof WebAssembly === "object", typeof WebAssembly)],
  ["WebAssembly SIMD", wasmSimd],
  ["navigator.audioSession", sessaoDeAudio],
];

// Chama o getUserMedia DE VERDADE (sem gesto do usuário e sem como tocar no prompt do sistema): registra o que vier, sem fingir sucesso. Fica por último no relatório.
const ESPERA_DO_GETUSERMEDIA_MS = 5000;
const SEM_RESPOSTA = Symbol("sem resposta");
const pararFaixas = (fluxo) => fluxo.getTracks().forEach((f) => f.stop());
const descreverFaixas = (fluxo) => fluxo.getAudioTracks().map((f) => `${f.label || "sem rótulo"} (${f.readyState})`).join(", ");
/** A chamada e o limite de tempo; se o prompt for aceito depois do limite, ninguém mais usa o fluxo e o microfone é solto na hora. */
function pedirMicrofone() {
  const estado = { estourou: false };
  const chamada = navigator.mediaDevices.getUserMedia({ audio: true }).then(
    (fluxo) => { if (estado.estourou) pararFaixas(fluxo); return { fluxo }; },
    (erro) => ({ erro }),
  );
  let espera;
  const tempo = new Promise((res) => { espera = setTimeout(() => { estado.estourou = true; res(SEM_RESPOSTA); }, ESPERA_DO_GETUSERMEDIA_MS); });
  return Promise.race([chamada, tempo]).finally(() => clearTimeout(espera));
}
function resultadoDoPedido(r) {
  if (r === SEM_RESPOSTA) return falha(`sem resposta em ${ESPERA_DO_GETUSERMEDIA_MS / 1000} s (prompt de permissão pendente ou ignorado)`);
  if (r.erro) return falha(`${r.erro.name}: ${r.erro.message}`);
  try {
    return ok(`obteve o fluxo: ${descreverFaixas(r.fluxo)}`);
  } finally {
    pararFaixas(r.fluxo);
  }
}
async function getUserMediaChamada(tipoDaSessao) {
  if (tipoDaSessao && "audioSession" in navigator) navigator.audioSession.type = tipoDaSessao; // o item "navigator.audioSession" deixou a sessão em 'playback', que não captura
  if (!navigator.mediaDevices?.getUserMedia) return falha("navigator.mediaDevices.getUserMedia ausente");
  return resultadoDoPedido(await pedirMicrofone());
}
const SONDAS_AUDIO_GUM = [
  ["getUserMedia (chamada real)", () => getUserMediaChamada(null)],
  ["getUserMedia (chamada real, audioSession play-and-record)", () => getUserMediaChamada("play-and-record")],
];
