// BM_SONDA_WEBKIT_MARCADOR
// Sonda de recursos do WKWebView (Fase A2 do iOS). Sem dependências: cada teste devolve {status: ok|fail, detalhe}.
// O relatório sai por 3 canais, porque o console do WKWebView não é legível no runner: (1) POST para o ouvinte do runner (127.0.0.1, a rede do
// simulador é a do host), (2) localStorage (arquivo no contêiner do app, lido do host) e (3) a própria tela (captura com `simctl io screenshot`).
// Os arquivos sonda-base.js, sonda-armazenamento.js, sonda-audio.js e sonda-sistema.js são carregados antes (ver index.html) e trazem as sondas.

async function sondar() {
  registrar("ambiente.userAgent", "ok", navigator.userAgent);
  registrar("ambiente.origem", "ok", `${location.href}`);
  for (const [id, fn] of [...SONDAS_ARMAZENAMENTO, ...SONDAS_AUDIO, ...SONDAS_SISTEMA]) await teste(id, fn);
}

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
function guardarLocal(json) {
  try {
    localStorage.setItem("bm-sonda-relatorio", json);
    return "localStorage ok";
  } catch (e) {
    return `localStorage falhou: ${e}`;
  }
}
async function enviarAoOuvinte(json) {
  try {
    const r = await fetch(`http://127.0.0.1:${PORTA}/relatorio`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: json });
    return `POST ${r.status}`;
  } catch (e) {
    return `POST falhou: ${e.name}: ${e.message}`;
  }
}
const linhaDaTabela = (r) => `<tr><td>${esc(r.id)}</td><td class="${r.status}">${r.status}</td><td>${esc(r.detalhe)}</td></tr>`;
async function finalizar() {
  const json = JSON.stringify({ quando: new Date().toISOString(), resultados });
  const local = guardarLocal(json);
  document.getElementById("tabela").innerHTML = resultados.map(linhaDaTabela).join("");
  const envio = await enviarAoOuvinte(json);
  document.getElementById("estado").textContent = `pronto (${resultados.length} itens); ${local}; ${envio}`;
}

sondar().then(finalizar, (e) => { registrar("sonda", "fail", String(e)); finalizar(); });
