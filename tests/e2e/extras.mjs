// Teste de ponta a ponta dos PACOTES EXTRAS de hinos, num Chrome de verdade (headless e MUDO). Rodar: npm run test:e2e:extras
//
// Sobe o Vite e um Chrome e entrega ao app, por um `invoke` simulado do Tauri (como o tests/e2e/karaoke.mjs), tudo o que o Rust e a rede fariam: o hinário principal, a lista de
// pacotes extras instalados (guardada no sessionStorage, para sobreviver a uma recarga) e o plugin HTTP (o índice remoto e o `hinario.json` do pacote). Só dados SINTÉTICOS
// (a fixture src-tauri/tests/fixtures/pacote-extra-sintetico.json): nada sai para a rede, nada é publicado. Todas as esperas são por CONDIÇÃO (nunca por tempo fixo).
// Cobre: índice sem `pacotes[]` (nada aparece, nenhum erro); com `pacotes[]` (o cartão em Ajustes > Conteúdo); instalar (os hinos na lista, com o rótulo do pacote; os créditos e o
// aviso de risco alto na ficha; a linha em "Estado do app"); remover (volta ao início); e a frase curta do cartão em UMA linha a 22,5 rem (360 px) nos três idiomas.
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

const RAIZ = new URL("../../", import.meta.url).pathname;
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Os dados sintéticos -------------------------------------------------------------------------------------------------------------------------------------------------------------
const TEXTO_DO_PACOTE = readFileSync(join(RAIZ, "src-tauri/tests/fixtures/pacote-extra-sintetico.json"), "utf8");
const PACOTE = JSON.parse(TEXTO_DO_PACOTE);
const BYTES_DO_PACOTE = Array.from(Buffer.from(TEXTO_DO_PACOTE, "utf8"));
const ID = PACOTE.hinario.id;
const NOME = PACOTE.hinario.nome;
const PREFIXO = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/";
const INDICE_COM = {
  versao: 1,
  pacotes: [
    {
      id: ID, nome: NOME, faixa: PACOTE.hinario.faixa, hinos: PACOTE.hinos.length,
      hinario: { url: `${PREFIXO}${ID}/${ID}.json`, arquivo: `${ID}.json`, bytes: BYTES_DO_PACOTE.length, sha256: createHash("sha256").update(TEXTO_DO_PACOTE).digest("hex") },
    },
  ],
};
const HINARIO_PRINCIPAL = { versao: 1, hinario: { id: "e2e-principal", nome: "Principal e2e", idioma: "pt-BR" }, hinos: [{ numero: 5, titulo: "Hino principal fictício", letra: ["1. la la"], vozes: [] }] };

/** Uma expressão JS que reconstrói o valor no navegador: o JSON vai em base64, então nenhum texto de dado vira código (sem escape a errar). */
const incluir = (valor) => `JSON.parse(new TextDecoder().decode(Uint8Array.from(atob("${Buffer.from(JSON.stringify(valor), "utf8").toString("base64")}"), (c) => c.charCodeAt(0))))`;

// O que o Tauri faria. `window.__E2E` (por cenário) diz se o índice traz pacotes e em que idioma o app abre; o 1º carregamento de cada cenário zera o armazenamento.
function montarStub(config, cenario) {
  return `(() => {
  window.__E2E = ${incluir(config)};
  const marca = "e2e-ini-" + ${incluir(cenario)};
  if (!sessionStorage.getItem(marca)) {
    localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem(marca, "1");
    localStorage.setItem("idioma", window.__E2E.idioma);
  }
  const instalados = () => JSON.parse(sessionStorage.getItem("e2e-extras") ?? "[]");
  const guardar = (l) => sessionStorage.setItem("e2e-extras", JSON.stringify(l));
  const pacote = { hinario: ${incluir(PACOTE)}, exemplo: false, partituras: {} };
  const lista = () => instalados().map((id) => ({ id, pacote, erro: null }));
  const indice = ${incluir(JSON.stringify(INDICE_COM))};
  const corpos = ${incluir(BYTES_DO_PACOTE)};
  const pedidos = new Map(); const respostas = new Map(); let rid = 0;
  const corpoDe = (url) => (url.endsWith("indice.json") ? Array.from(new TextEncoder().encode(window.__E2E.indice ? indice : '{"versao":1}')) : corpos);
  const http = {
    fetch: (_a, o) => { const url = JSON.parse(decodeURIComponent(o.headers["client-config"])).url; pedidos.set(++rid, url); return rid; },
    fetch_send: ({ rid: r }) => { const url = pedidos.get(r); const corpo = corpoDe(url); respostas.set(r + 100000, { corpo, lido: false }); return { status: 200, statusText: "OK", url, headers: [["content-length", String(corpo.length)]], rid: r + 100000 }; },
    fetch_read_body: ({ rid: r }) => { const x = respostas.get(r); if (x.lido) return [1]; x.lido = true; return [...x.corpo, 0]; },
  };
  const comandos = {
    carregar_hinario: () => ({ hinario: ${incluir(HINARIO_PRINCIPAL)}, exemplo: false, partituras: {} }),
    listar_pacotes_extras: () => lista(),
    importar_pacote_extra: ({ pedido }) => { guardar([...new Set([...instalados(), pedido.id])]); return pacote; },
    remover_pacote_extra: ({ id }) => { guardar(instalados().filter((x) => x !== id)); return lista(); },
  };
  window.__TAURI_INTERNALS__ = {
    invoke: async (cmd, args, opcoes) => {
      if (comandos[cmd]) return comandos[cmd](args);
      if (cmd.startsWith("plugin:http|") && http[cmd.slice(12)]) return http[cmd.slice(12)](args, opcoes);
      if (cmd.startsWith("plugin:")) return null;
      throw new Error("comando desconhecido no stub do e2e: " + cmd);
    },
    transformCallback: () => 0,
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main", windowLabel: "main" } },
  };
})();`;
}

// --- O Vite e o Chrome ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const filhos = [];
let perfil = null;

/** Duas portas livres, reservadas JUNTAS (para não saírem iguais) e só depois liberadas. */
async function duasPortas() {
  const abrir = () =>
    new Promise((resolve, rejeitar) => {
      const s = createServer();
      s.once("error", rejeitar);
      s.listen(0, "127.0.0.1", () => resolve(s));
    });
  const servidores = [await abrir(), await abrir()];
  const portas = servidores.map((s) => s.address().port);
  await Promise.all(servidores.map((s) => new Promise((r) => s.close(r))));
  return portas;
}

function encerrar(p, sinal) {
  try {
    process.kill(-p.pid, sinal);
  } catch {
    /* já saiu */
  }
}

/** O grupo de processos ainda tem alguém vivo? `kill(-pid, 0)` não envia nada: só falha quando o grupo esvaziou. */
function grupoVivo(p) {
  try {
    process.kill(-p.pid, 0);
    return true;
  } catch {
    return false;
  }
}

async function aguardarGrupo(p, ms) {
  for (const fim = Date.now() + ms; grupoVivo(p) && Date.now() < fim; ) await dormir(100);
}

/** Encerra Vite e Chrome (o Chrome ainda escreve no perfil ao sair): espera o grupo sumir e só força quem sobrou; depois apaga o perfil. */
async function limpar() {
  for (const p of filhos) encerrar(p, "SIGTERM");
  await Promise.all(filhos.map((p) => aguardarGrupo(p, 4000)));
  for (const p of filhos) if (grupoVivo(p)) encerrar(p, "SIGKILL");
  await Promise.all(filhos.map((p) => aguardarGrupo(p, 2000)));
  if (perfil) rmSync(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}

async function esperarUrl(url, ms) {
  for (const fim = Date.now() + ms; Date.now() < fim; await dormir(300)) {
    const ok = await fetch(url).then((r) => r.ok, () => false);
    if (ok) return;
  }
  throw new Error(`não respondeu a tempo: ${url}`);
}

function subir(comando, args, opcoes = {}) {
  const p = spawn(comando, args, { stdio: "ignore", detached: true, ...opcoes });
  filhos.push(p);
  return p;
}

function acharChrome() {
  const candidatos = [process.env.CHROME, "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"].filter(Boolean);
  const achado = candidatos.find((c) => {
    try {
      execFileSync(c, ["--version"], { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  });
  if (!achado) throw new Error("Chrome ou Chromium não encontrado (defina CHROME com o caminho do executável)");
  return achado;
}

/** Liga ao protocolo de depuração: `enviar` (comando) e `av` (avalia uma expressão e devolve o valor). Guarda as exceções da página em `excecoes`. */
async function conectar(portaChrome) {
  const alvos = await (await fetch(`http://127.0.0.1:${portaChrome}/json`)).json();
  const ws = new WebSocket(alvos.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  const espera = new Map();
  const excecoes = [];
  let n = 0;
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && espera.has(m.id)) espera.get(m.id).resolve(m);
    if (m.method === "Runtime.exceptionThrown") excecoes.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300));
  };
  const enviar = (method, params = {}) =>
    new Promise((resolve, rejeitar) => {
      const id = ++n;
      const limite = setTimeout(() => rejeitar(new Error(`sem resposta do Chrome a ${method} em 30 s`)), 30000);
      espera.set(id, { resolve: (m) => (clearTimeout(limite), resolve(m)), rejeitar: (e) => (clearTimeout(limite), rejeitar(e)) });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const fechou = () => [...espera.values()].forEach((x) => x.rejeitar(new Error("a conexão com o Chrome fechou")));
  ws.onclose = fechou;
  ws.onerror = fechou;
  const av = async (expressao) => {
    const r = await enviar("Runtime.evaluate", { expression: expressao, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
    return r.result?.result?.value;
  };
  /** Chama uma função FIXA no navegador com os valores como argumentos (em base64, via `incluir`): nenhum valor vira código. */
  const avCom = (funcao, ...args) => av(`(${funcao.toString()})(...${incluir(args)})`);
  return { enviar, av, avCom, excecoes };
}

async function iniciarNavegador() {
  const [portaVite, portaChrome] = await duasPortas();
  subir(process.execPath, [join(RAIZ, "node_modules/vite/bin/vite.js"), "dev", "--port", String(portaVite), "--strictPort", "--host", "127.0.0.1"], { cwd: RAIZ });
  perfil = mkdtempSync(join(tmpdir(), "bm-e2e-extras-"));
  subir(acharChrome(), ["--headless=new", "--no-sandbox", "--disable-gpu", "--mute-audio", "--window-size=412,915", `--user-data-dir=${perfil}`, `--remote-debugging-port=${portaChrome}`, "about:blank"]);
  await esperarUrl(`http://127.0.0.1:${portaVite}/`, 60000);
  await esperarUrl(`http://127.0.0.1:${portaChrome}/json/version`, 30000);
  const c = await conectar(portaChrome);
  await c.enviar("Page.enable");
  await c.enviar("Runtime.enable");
  return { ...c, base: `http://127.0.0.1:${portaVite}` };
}

// --- Ferramentas dos cenários --------------------------------------------------------------------------------------------------------------------------------------------------------
const resultados = [];
const confere = (ok, msg) => {
  resultados.push(ok);
  console.log(`${ok ? "ok    " : "FALHOU"} ${msg}`);
};

/** Espera a expressão ficar verdadeira (sondando a cada 100 ms); passado o prazo LANÇA, com a condição na mensagem (o cenário falha com um texto claro). A compilação a frio das rotas pelo Vite pode levar dezenas de segundos. */
async function esperar(c, expressao, ms = 90000) {
  for (const fim = Date.now() + ms; Date.now() < fim; await dormir(100)) {
    if (await c.av(`Boolean(${expressao})`).catch(() => false)) return true;
  }
  throw new Error(`a condição não veio a tempo: ${expressao}`);
}

/** Começa um cenário: o stub novo (com a configuração dele) vale para todo documento novo; o 1º carregamento zera o armazenamento. */
async function comecar(c, cenario, config) {
  if (c.scriptAtual) await c.enviar("Page.removeScriptToEvaluateOnNewDocument", { identifier: c.scriptAtual });
  const r = await c.enviar("Page.addScriptToEvaluateOnNewDocument", { source: montarStub({ idioma: "pt", indice: true, ...config }, cenario) });
  c.scriptAtual = r.result.identifier;
  c.excecoes.length = 0;
}

async function ir(c, caminho) {
  await c.enviar("Page.navigate", { url: `${c.base}${caminho}` });
  await esperar(c, `document.readyState === "complete" && location.pathname === ${incluir(caminho.split("?")[0])}`, 30000);
}

/** Abre um cartão de Ajustes (um <details>) e espera ele aparecer. */
async function abrirCartao(c, id) {
  const ok = await esperar(c, `document.getElementById(${incluir(id)})`);
  await c.avCom((i) => { document.getElementById(i).open = true; }, id);
  return ok;
}

const clicarBotao = (c, seletor, padrao) =>
  c.avCom((sel, fonte) => { const b = [...document.querySelectorAll(sel)].find((x) => new RegExp(fonte).test(x.textContent)); b?.click(); return !!b; }, seletor, padrao.source);
const cartaoDoPacote = `document.querySelector("#pacotes-extras .pacote")`;
const detalheDoCartao = `${cartaoDoPacote}?.querySelector(".meta")?.textContent ?? ""`;
const linhaDoEstado = (c, rotulo) =>
  c.avCom((r) => [...document.querySelectorAll("#estado dt")].find((d) => d.textContent === r)?.nextElementSibling?.textContent ?? null, rotulo);

// --- Os cenários ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
async function indiceSemPacotes(c) {
  await comecar(c, "sem", { indice: false });
  await ir(c, "/ajustes");
  await abrirCartao(c, "conteudo");
  const consultou = await esperar(c, `localStorage.getItem("indice.guardado") !== null`);
  confere(consultou, "índice sem pacotes[]: o app consultou e guardou o índice");
  confere(await c.av(`!document.getElementById("pacotes-extras") && !document.querySelector('#conteudo [role="alert"]')`), "índice sem pacotes[]: nenhum cartão de pacotes extras e nenhum aviso de erro em Conteúdo");
  await abrirCartao(c, "estado");
  confere((await linhaDoEstado(c, "Pacotes extras")) === "nenhum", "índice sem pacotes[]: o Estado do app diz \"nenhum\" nos pacotes extras");
  await ir(c, "/");
  await esperar(c, `document.querySelector("ul a[href='/hino/5']")`);
  confere(await c.av(`!document.querySelector(".pacote-rotulo") && !document.querySelector(".colecao")`), "índice sem pacotes[]: um pacote só (o hinário): lista simples, sem cabeçalho de coleção");
  confere(c.excecoes.length === 0, `índice sem pacotes[]: nenhuma exceção na página ${JSON.stringify(c.excecoes)}`);
}

async function cartaoEInstalacao(c) {
  await comecar(c, "com", {});
  await ir(c, "/ajustes");
  await abrirCartao(c, "conteudo");
  const apareceu = await esperar(c, cartaoDoPacote);
  confere(apareceu && (await c.av(`${cartaoDoPacote}.querySelector("strong").textContent`)) === NOME, "com pacotes[]: o cartão do pacote aparece em Ajustes > Conteúdo");
  confere(/Não instalado/.test(await c.av(detalheDoCartao)) && (await c.av(`!!${cartaoDoPacote}.querySelector("button.primario")`)), "com pacotes[]: ainda não instalado, com o botão Baixar");
  await clicarBotao(c, "#pacotes-extras .pacote button.primario", /Baixar/);
  const instalou = await esperar(c, `/Instalado$/.test(${detalheDoCartao}) && !/Não/.test(${detalheDoCartao})`);
  confere(instalou, "instalar: o cartão passa a Instalado");
  confere(await c.av(`${detalheDoCartao}`).then((d) => d.startsWith("2 hinos")), "instalar: o cartão diz quantos hinos o pacote tem");
}

async function estadoDoApp(c) {
  await abrirCartao(c, "estado");
  const valor = await linhaDoEstado(c, "Pacotes extras");
  const esperado = `${ID}: 2 hinos · faixa ${PACOTE.hinario.faixa[0]}-${PACOTE.hinario.faixa[1]} · pacote ${INDICE_COM.pacotes[0].hinario.sha256.slice(0, 8)}`;
  confere(valor === esperado, `instalar: o Estado do app traz id, hinos, faixa e versão do pacote (${JSON.stringify(valor)})`);
}

const cabecalhos = `document.querySelectorAll(".colecao h2 > button")`;
/** O cabeçalho da coleção pela POSIÇÃO (0 = o hinário, 1 = o pacote): nenhum texto da página vira código. */
const cabecalhoDe = (posicao) => `${cabecalhos}[${Number(posicao)}]`;

async function hinosNaLista(c) {
  await ir(c, "/");
  // Dois pacotes importados (o hinário e o extra): a lista vira um accordion, com um grupo por pacote. O hinário abre por padrão; o extra, fechado.
  await esperar(c, `${cabecalhos}.length === 2`);
  confere(await c.av(`[...${cabecalhos}].map((b) => b.querySelector(".nome").textContent).join("|")`) === `Principal e2e|${NOME}`, "instalar: a lista vira accordion, com o hinário primeiro e o pacote depois");
  confere(await c.av(`${cabecalhoDe(0)}.getAttribute("aria-expanded") === "true" && ${cabecalhoDe(1)}.getAttribute("aria-expanded") === "false"`), "accordion: o hinário começa aberto e o pacote extra, fechado");
  confere(await c.av(`${cabecalhoDe(1)}.querySelector(".contagem").textContent === "${PACOTE.hinos.length} hinos"`), "accordion: o cabeçalho mostra a contagem de hinos");
  confere(await c.av(`!!document.querySelector("a[href='/hino/5'] .num") && !document.querySelector("a[href='/hino/1001']")`), "accordion: o hinário mostra os números e o pacote fechado não monta as linhas");
  confere(await c.av(`document.getElementById(${cabecalhoDe(1)}.getAttribute("aria-controls")) !== null`), "accordion: o aria-controls aponta para um painel que existe");
  await c.av(`${cabecalhoDe(1)}.click()`);
  await esperar(c, `document.querySelectorAll(".pacote-rotulo, .num").length === 1`); // só o número do hino 5: o pacote não tem número na tela
  confere(await c.av(`document.querySelectorAll("a[href^='/hino/100']").length === ${PACOTE.hinos.length} && !document.querySelector("a[href^='/hino/100'] .num")`), "accordion: aberto o pacote, os hinos aparecem SEM número na tela");
  await ir(c, "/");
  await esperar(c, `${cabecalhos}.length === 2`);
  confere(await c.av(`${cabecalhoDe(1)}.getAttribute("aria-expanded") === "true" && !!document.querySelector("a[href='/hino/1001']")`), "accordion: o estado aberto do pacote é lembrado ao voltar à lista");
  await c.av(`${cabecalhoDe(0)}.click()`);
  await esperar(c, `!document.querySelector("a[href='/hino/5']")`);
  confere(await c.av(`${cabecalhoDe(0)}.getAttribute("aria-expanded") === "false"`), "accordion: fechar o hinário esconde os hinos dele");
  await c.av(`${cabecalhoDe(0)}.click()`);
}

/** Digita na busca da lista com o teclado do Chrome (`Input.insertText` dispara o evento `input` que o `bind:value` do Svelte escuta); sem texto, esvazia. Nenhum texto vira código. */
async function digitar(c, texto) {
  await c.av(`(() => { const i = document.querySelector('input[type="search"]'); i.focus(); i.select(); if (!i.value) return true; i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
  if (texto) await c.enviar("Input.insertText", { text: texto });
}

async function buscaESemNumero(c) {
  await ir(c, "/");
  await esperar(c, `${cabecalhos}.length === 2`);
  // O texto procura em TODAS as coleções (a do pacote está fechada) e o resultado leva o nome da coleção, sem número.
  await digitar(c, "sint");
  await esperar(c, `document.querySelectorAll("a[href^='/hino/100']").length > 0`);
  const achados = await c.av(`[...document.querySelectorAll("a[href^='/hino/100']")].map((a) => ({ rotulo: a.querySelector(".pacote-rotulo")?.textContent ?? null, num: !!a.querySelector(".num") }))`);
  confere(achados.length > 0 && achados.every((a) => a.rotulo === NOME && !a.num), "busca por texto: acha o hino do pacote fechado, com o nome da coleção e sem número");
  // O número só vale para o hinário: o do pacote (1001) é a chave técnica escondida, e o do hinário (5) segue achando.
  await digitar(c, "1001");
  await esperar(c, `!document.querySelector("a[href='/hino/1001']")`);
  confere(await c.av(`!document.querySelector("a[href='/hino/1001']")`), "busca por número: o número do hino sem número não acha nada");
  await digitar(c, "5");
  await esperar(c, `document.querySelector("a[href='/hino/5']")`);
  confere(await c.av(`!!document.querySelector("a[href='/hino/5'] .num") && document.querySelector("a[href='/hino/5'] .pacote-rotulo")?.textContent === "Principal e2e"`), "busca por número: acha o hino do hinário, numerado, com o nome da coleção");
  await digitar(c, "");
  // A ficha do hino sem número: nenhum número no cabeçalho nem no título da página.
  await ir(c, "/hino/1001");
  await esperar(c, `document.querySelector("header.barra")?.textContent.includes("sint")`);
  confere(await c.av(`!document.querySelector("header.barra").textContent.includes("1001") && !document.title.includes("1001")`), "ficha do hino sem número: o cabeçalho e o título da página não mostram o número");
  await ir(c, "/hino/5");
  await esperar(c, `document.querySelector("header.barra")?.textContent.includes("5 ·")`);
  confere(await c.av(`document.querySelector("header.barra").textContent.includes("5 ·")`), "ficha do hino numerado: o cabeçalho mostra o número");
}

async function creditosDosHinos(c) {
  const cartaoDosCreditos = `[...document.querySelectorAll("#painel-ouvir details.cartao")].find((d) => /^(Créditos desta obra|Credits for this work|Créditos de esta obra)$/.test(d.querySelector(".titulo").textContent.trim()))`;
  await ir(c, "/hino/1002");
  confere(await esperar(c, `${cartaoDosCreditos}`), "ficha do hino extra: o cartão de créditos está na aba Ouvir");
  confere(await c.av(`!${cartaoDosCreditos}.open && ${cartaoDosCreditos}.getAttribute("name") === "cartoes-ouvir"`), "créditos: fechado por padrão e no grupo dos cartões da aba Ouvir");
  confere(await c.av(`!!document.querySelector(".aviso.erro") && !document.querySelector(".aviso.erro").closest("details")`), "ficha de um hino de risco alto: o aviso aparece com o cartão fechado");
  await c.av(`${cartaoDosCreditos}.querySelector("summary").click()`);
  confere(await esperar(c, `${cartaoDosCreditos}.open && ${cartaoDosCreditos}.querySelector("dd")`), "créditos: abre ao tocar e mostra os campos");
  confere(await c.av(`[...document.querySelectorAll("#painel-ouvir details.cartao")].filter((d) => d.open).length === 1`), "créditos aberto: os outros cartões da aba Ouvir ficam fechados");
  await c.av(`document.querySelector("#painel-ouvir details.cartao:not([open]) summary").click()`);
  confere(await esperar(c, `!${cartaoDosCreditos}.open`), "abrir outro cartão da aba Ouvir fecha o de créditos");
  await ir(c, "/hino/1001");
  await esperar(c, `${cartaoDosCreditos}`);
  await c.av(`${cartaoDosCreditos}.querySelector("summary").click()`);
  await esperar(c, `${cartaoDosCreditos}.open`);
  confere(await c.av(`!document.querySelector(".aviso.erro") && !/Risco|Direitos|Risk|Rights|Riesgo|Derechos/.test(${cartaoDosCreditos}.textContent)`), "ficha de um hino de risco baixo: sem linha de risco e sem o aviso");
}

async function remover(c) {
  await ir(c, "/ajustes");
  await abrirCartao(c, "conteudo");
  await esperar(c, `/Instalado$/.test(${detalheDoCartao})`);
  await clicarBotao(c, "#pacotes-extras .pacote button", /Remov|Remove/);
  await esperar(c, `document.querySelector('#pacotes-extras [role="alertdialog"]')`);
  await clicarBotao(c, '#pacotes-extras [role="alertdialog"] button.perigo', /Remov|Remove/);
  const voltou = await esperar(c, `/Não instalado/.test(${detalheDoCartao}) && ${cartaoDoPacote}.querySelector("button.primario")`);
  confere(voltou, "remover: o cartão volta a Não instalado, com o botão Baixar");
  await abrirCartao(c, "estado");
  confere((await linhaDoEstado(c, "Pacotes extras")) === "nenhum", "remover: o Estado do app volta a \"nenhum\"");
  await ir(c, "/");
  await esperar(c, `document.querySelector("a[href='/hino/5']")`);
  confere(await c.av(`!document.querySelector(".pacote-rotulo") && !document.querySelector("a[href='/hino/1001']")`), "remover: os hinos do pacote saem da lista");
  confere(await c.av(`${cabecalhos}.length === 0 && !!document.querySelector("a[href='/hino/5']")`), "remover: sobrando um pacote só, a lista volta a ser simples, sem cabeçalho de coleção");
  confere(c.excecoes.length === 0, `com pacotes[]: nenhuma exceção na página ${JSON.stringify(c.excecoes)}`);
}

/** A frase curta do cartão (`extras.curto`) tem de caber em UMA linha a 22,5 rem (360 px) nos três idiomas: nada de reticências nem de corte. */
async function fraseEmUmaLinha(c, idioma) {
  await comecar(c, `largura-${idioma}`, { idioma });
  await c.enviar("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await ir(c, "/ajustes");
  await abrirCartao(c, "conteudo");
  const achou = await esperar(c, `document.getElementById("explica-extras-curto")`);
  const m = await c.av(`(() => { const e = document.getElementById("explica-extras-curto"); return e ? { sw: e.scrollWidth, cw: e.clientWidth, texto: e.textContent } : null; })()`);
  confere(achou && m !== null && m.sw <= m.cw, `a frase curta cabe em uma linha a 22,5 rem (${idioma}): ${JSON.stringify(m)}`);
}

/** Roda um cenário; se lançar (uma condição que não veio, o Chrome que caiu), registra a falha com a mensagem e segue para o próximo. */
async function rodar(nome, cenario) {
  try {
    await cenario();
  } catch (e) {
    confere(false, `${nome}: ${e.message}`);
  }
}

async function principal() {
  const c = await iniciarNavegador();
  await rodar("índice sem pacotes[]", () => indiceSemPacotes(c));
  await rodar("cartão e instalação", () => cartaoEInstalacao(c));
  await rodar("estado do app", () => estadoDoApp(c));
  await rodar("lista de hinos", () => hinosNaLista(c));
  await rodar("busca e hino sem número", () => buscaESemNumero(c));
  await rodar("créditos", () => creditosDosHinos(c));
  await rodar("remover", () => remover(c));
  for (const idioma of ["pt", "en", "es"]) await rodar(`frase curta (${idioma})`, () => fraseEmUmaLinha(c, idioma));
}

principal()
  .catch((e) => {
    console.error(e);
    resultados.push(false);
  })
  .finally(async () => {
    await limpar();
    const falhas = resultados.filter((r) => !r).length;
    console.log(falhas === 0 ? `\nTodos os ${resultados.length} testes passaram.` : `\n${falhas} de ${resultados.length} falharam.`);
    process.exit(falhas === 0 ? 0 : 1);
  });
