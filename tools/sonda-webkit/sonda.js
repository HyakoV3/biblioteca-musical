// BM_SONDA_WEBKIT_MARCADOR
// Sonda de recursos do WKWebView (Fase A2 do iOS). Sem dependências: cada teste devolve {status: ok|fail, detalhe}.
// O relatório sai por 3 canais, porque o console do WKWebView não é legível no runner: (1) POST para o ouvinte do runner (127.0.0.1, a rede do
// simulador é a do host), (2) localStorage (arquivo no contêiner do app, lido do host) e (3) a própria tela (captura com `simctl io screenshot`).
// Os arquivos sonda-base.js, sonda-armazenamento.js, sonda-audio.js, sonda-microfone.js e sonda-sistema.js são carregados antes (ver index.html) e trazem as sondas.

// Um arquivo que não carregou (404, erro de sintaxe, nome repetido) não derruba os outros grupos: a falha entra no relatório com o nome do arquivo.
const GRUPOS = [
  ["sonda-armazenamento.js", () => SONDAS_ARMAZENAMENTO],
  ["sonda-audio.js", () => SONDAS_AUDIO],
  ["sonda-sistema.js", () => SONDAS_SISTEMA],
  ["sonda-microfone.js (getUserMedia)", () => SONDAS_AUDIO_GUM], // por último: os itens anteriores seguem na mesma ordem
];
async function sondarGrupo(arquivo, obter) {
  let lista;
  try {
    lista = obter();
  } catch (e) {
    registrar(arquivo, "fail", `não carregou: ${e}`);
    return;
  }
  for (const [id, fn] of lista) await teste(id, fn);
}

async function sondar() {
  registrar("ambiente.userAgent", "ok", navigator.userAgent);
  registrar("ambiente.origem", "ok", `${location.href}`);
  for (const [arquivo, obter] of GRUPOS) await sondarGrupo(arquivo, obter);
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
const PEDIDO_AO_OUVINTE = (json) => ({ method: "POST", headers: { "Content-Type": "text/plain" }, body: json });
async function enviarAoOuvinte(json) {
  try {
    const r = await fetch(`http://127.0.0.1:${PORTA}/relatorio`, PEDIDO_AO_OUVINTE(json));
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
