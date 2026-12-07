// BM_SONDA_WEBKIT_MARCADOR
// Sonda do microfone: chama o getUserMedia de verdade (carregada depois de sonda-audio.js, de onde vem a sonda de `navigator.audioSession`).
// Chama o getUserMedia DE VERDADE (sem gesto do usuário e sem como tocar no prompt do sistema): registra o que vier, sem fingir sucesso. Fica por último no relatório.
const ESPERA_DO_GETUSERMEDIA_MS = 5000;
const SEM_RESPOSTA = Symbol("sem resposta");
const pararFaixas = (fluxo) => fluxo.getTracks().forEach((f) => f.stop());
const descreverFaixas = (fluxo) => fluxo.getAudioTracks().map((f) => `${f.label || "sem rótulo"} (${f.readyState})`).join(", ");
/** O fluxo que chegou: se o limite já estourou, ninguém mais o usa e o microfone é solto na hora. */
const aceitarFluxo = (estado) => (fluxo) => {
  if (estado.estourou) pararFaixas(fluxo);
  return { fluxo };
};
/** Uma espera de `ms`: `promessa` resolve ao fim dela, e `cancelar` desarma o relógio. */
function esperar(ms) {
  let relogio;
  const promessa = new Promise((res) => { relogio = setTimeout(res, ms); });
  return { promessa, cancelar: () => clearTimeout(relogio) };
}
/** A chamada e o limite de tempo; se o prompt for aceito depois do limite, ninguém mais usa o fluxo e o microfone é solto na hora. */
function pedirMicrofone() {
  const estado = { estourou: false };
  const chamada = navigator.mediaDevices.getUserMedia({ audio: true }).then(aceitarFluxo(estado), (erro) => ({ erro }));
  const limite = esperar(ESPERA_DO_GETUSERMEDIA_MS);
  const tempo = limite.promessa.then(() => { estado.estourou = true; return SEM_RESPOSTA; });
  return Promise.race([chamada, tempo]).finally(limite.cancelar);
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
