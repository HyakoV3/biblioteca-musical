// BM_SONDA_WEBKIT_MARCADOR
// Base da sonda: o registro dos resultados e os ajudantes comuns. Carregada primeiro (scripts comuns, escopo global compartilhado).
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

const falha = (detalhe) => ({ status: "fail", detalhe });
const ok = (detalhe) => ({ status: "ok", detalhe });
