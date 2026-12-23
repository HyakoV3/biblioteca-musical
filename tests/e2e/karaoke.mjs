// Teste de ponta a ponta do karaokê, num Chrome de verdade (headless e MUDO). Rodar: npm run test:e2e
//
// Sobe o servidor de desenvolvimento do Vite e um Chrome, entrega ao app um hino FICTÍCIO (por um `invoke` simulado
// do Tauri) e confere, na aba Letra: a sílaba acesa acompanha o tempo da sincronia, a pausa congela o destaque e
// desligar o botão apaga tudo. Depois confere a aba Partitura (I-08): quando aparece, o SVG embutido seguindo o tema, o zoom, a
// fonte Leipzig e o aviso para Ajustes. Precisa de um Chrome ou Chromium instalado (variável CHROME para indicar o caminho).
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

// Portas LIVRES, escolhidas pelo sistema a cada execução (antes eram fixas, 5199 e 9340): duas execuções ao mesmo tempo na mesma máquina (dois jobs do CI, ou o e2e local durante o CI) ou um Chrome órfão
// de outro projeto numa porta fixa faziam o teste falar com o Vite ou o Chrome errado ("sem resposta do Chrome a Runtime.evaluate em 30 s"). BM_E2E_PORTA_VITE e BM_E2E_PORTA_CHROME fixam uma porta, se for preciso.
// As portas são reservadas JUNTAS (dois servidores abertos ao mesmo tempo) e só depois liberadas, então nunca saem iguais. Entre liberar e o Vite/Chrome abrirem a porta ainda há uma janela
// minúscula em que outro processo poderia pegá-la: o Vite usa --strictPort e o Chrome é conferido em `esperarUrl`, então, se isso acontecer, o teste falha alto em vez de falar com o processo errado.
function reservarPortas(quantas) {
  const abrir = () =>
    new Promise((resolve, reject) => {
      const servidor = createServer();
      servidor.once("error", reject);
      servidor.listen(0, "127.0.0.1", () => resolve(servidor));
    });
  return Promise.all(Array.from({ length: quantas }, abrir)).then((servidores) => {
    const portas = servidores.map((x) => x.address().port);
    return Promise.all(servidores.map((x) => new Promise((r) => x.close(r)))).then(() => portas);
  });
}
// Uma porta fixada por variável de ambiente tem de ser um número de 1 a 65535; qualquer outra coisa é erro (e não um sorteio calado).
function portaDaVariavel(nome) {
  const v = process.env[nome];
  if (v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 65535) throw new Error(`${nome}="${v}" não é uma porta válida (1 a 65535)`);
  return n;
}
const [sorteadaVite, sorteadaChrome] = await reservarPortas(2);
const PORTA_VITE = portaDaVariavel("BM_E2E_PORTA_VITE") ?? sorteadaVite;
const PORTA_CHROME = portaDaVariavel("BM_E2E_PORTA_CHROME") ?? sorteadaChrome;
const RAIZ = new URL("../../", import.meta.url).pathname;

// Hino fictício: 2 estrofes, 5 sílabas por estrofe, cada uma em 2 batidas, a 120 bpm (1 s por sílaba).
const SILABAS = [0, 2, 4, 6, 8];
const nota = (t, midi) => [t, 2, midi];
const hinario = {
  versao: 1,
  hinario: { id: "e2e", nome: "Teste e2e", idioma: "pt-BR" },
  hinos: [
    {
      numero: 999,
      titulo: "Hino fictício",
      tonalidade: "Si♭ maior",
      andamento: 120,
      letra: ["1. do re mi", "fa sol", "", "2. la si do", "re mi"],
      vozes: ["Soprano", "Contralto", "Tenor", "Baixo"].map((nome, i) => ({
        nome,
        notas: SILABAS.map((t, k) => nota(t, 72 - i * 5 + (k % 2) * 2)),
      })),
      // Karaokê da partitura (I-12, fase B): 3 compassos na vez normal (de 4, 4 e 2 batidas; as batidas são as da vez, de 0 a 10).
      compassos: { normal: [[0, 0], [4, 1], [8, 2]] },
      sincronia: {
        normal: [
          { estrofe: 1, linhas: [[[0, 0, 2], [2, 3, 5], [4, 6, 8]], [[6, 0, 2], [8, 3, 6]]] },
          { estrofe: 2, linhas: [[[0, 0, 2], [2, 3, 5], [4, 6, 8]], [[6, 0, 2], [8, 3, 5]]] },
        ],
      },
    },
    // Só letra e sem partitura: serve para conferir que a aba Partitura não aparece num hino sem ela.
    { numero: 998, titulo: "Hino só com letra", letra: ["1. la la", "la la"], vozes: [] }, // o Rust sempre envia `vozes` (lista vazia por padrão)
  ],
};
// Partitura FICTÍCIA (nada de hino real): cinco linhas de pauta, uma "nota" (elipse) e um texto na fonte Leipzig, com um id para
// conferir o prefixo e o <svg> aninhado com color="black" como o do Verovio. No app de verdade, quem entrega o SVG
// é o Rust, já limpo; aqui o `invoke` simulado devolve o que o Rust devolveria.
// Karaokê por nota (I-26): as notas de cada um dos 3 compassos, como `[id, data-t, data-f, tipo]` (batidas dentro do compasso). O compasso 1 tem
// duas notas em sequência, o 2 tem duas vozes (uma de 4 batidas e uma de 2) e o 3 uma pausa de 2 batidas.
const NOTAS_DO_COMPASSO = [
  [["m0n0", 0, 2], ["m0n1", 2, 4]],
  [["m1n0", 0, 4], ["m1n1", 0, 2]],
  [["m2p0", 0, 2, "rest"]],
];
const SVG_PARTITURA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" overflow="hidden"><svg class="definition-scale" color="black" viewBox="0 0 400 120"><g id="bm-p-folha">${[20, 35, 50, 65, 80].map((y) => `<path d="M10 ${y} L390 ${y}"></path>`).join("")}<ellipse cx="60" cy="50" rx="10" ry="7"></ellipse><rect x="90" y="30" width="6" height="40"></rect><text x="120" y="110" font-family="Leipzig" font-size="30px">&#xE1D5; = 58</text>${[10, 130, 250].map((x, i) => `<g class="measure" id="bm-p-m${i}"><path d="M${x} 20 L${x} 80"></path><path d="M${x + 120} 20 L${x + 120} 80"></path>${NOTAS_DO_COMPASSO[i].map(([id, ini, fim, tipo], k) => tipo === "rest" ? `<g class="rest" id="bm-p-${id}" data-t="${ini}" data-f="${fim}"><rect x="${x + 20}" y="45" width="14" height="6"></rect></g>` : `<g class="note" id="bm-p-${id}" data-t="${ini}" data-f="${fim}"><g class="notehead"><ellipse cx="${x + 20 + 30 * k}" cy="${55 + 10 * k}" rx="8" ry="6"></ellipse></g><rect x="${x + 27 + 30 * k}" y="${25 + 10 * k}" width="2" height="30"></rect></g>`).join("")}${i === 0 ? '<g class="tie" id="bm-p-lig0" data-t="0" data-f="2"><path d="M28 70 C45 82 65 82 88 70 C65 88 45 88 28 70"></path></g><g class="slur" id="bm-p-exp0" data-t="0" data-f="2"><path d="M28 64 C44 48 72 40 96 38 C74 46 46 60 28 64"></path></g>' : ""}</g>`).join("")}</g></svg></svg>`;
// A versão de paisagem é outro desenho (marcado com data-largo, para saber qual foi entregue).
const SVG_PARTITURA_PAISAGEM = SVG_PARTITURA.replace('id="bm-p-folha"', 'id="bm-p-folha" data-largo="1"');
// Sílabas esperadas na 1ª vez (estrofe 1) e na 2ª (estrofe 2), com o início de cada uma em batidas.
const ESPERADO_VEZ1 = [["do", 0], ["re", 2], ["mi", 4], ["fa", 6], ["sol", 8]];
const ESPERADO_VEZ2 = [["la", 0], ["si", 2], ["do", 4], ["re", 6], ["mi", 8]];
const BPM = 120;
const MS_POR_BATIDA = 60000 / BPM;
// A 2ª vez começa depois da 1ª (10 batidas) mais a pausa de 2 s (4 batidas a 120 bpm). Definido uma vez e usado por tudo.
const BATIDAS_ESTROFE = 10;
const PAUSA_BATIDAS = (2 * BPM) / 60;
const INICIO_VEZ2 = BATIDAS_ESTROFE + PAUSA_BATIDAS;

// I-56, a rolagem proativa: um hino com 6 linhas de música (`g.system`) empilhadas, 2 compassos por linha (12 compassos), cada compasso de 1 batida (0,5 s a 120 bpm), então a linha i
// toca de i a i+1 s. A lista de compassos volta ao compasso 0 depois do 12º (a "estrofe 2"). Só aparece com `sessionStorage["e2e-rolagem"]`, para não mudar a lista dos outros testes.
const LINHAS_ROLAGEM = 6;
const HINO_ROLAGEM = {
  numero: 997,
  titulo: "Hino da rolagem",
  tonalidade: "Dó maior",
  andamento: 120,
  letra: ["1. la la", "la la"],
  vozes: [{ nome: "Soprano", notas: Array.from({ length: 14 }, (_, k) => [k, 1, 72]) }],
  compassos: { normal: [...Array.from({ length: 12 }, (_, m) => [m, m]), [12, 0], [13, 1]] },
};
const SVG_ROLAGEM = (() => {
  const sistema = (i) => `<g class="system" id="bm-p-s${i}">${[10, 200].map((x, j) => `<g class="measure" id="bm-p-s${i}m${j}">${[0, 1, 2, 3, 4].map((k) => `<path d="M${x} ${i * 220 + 10 + 40 * k} L${x + 180} ${i * 220 + 10 + 40 * k}"></path>`).join("")}<path d="M${x} ${i * 220 + 10} L${x} ${i * 220 + 170}"></path></g>`).join("")}</g>`;
  const alto = LINHAS_ROLAGEM * 220;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${alto}" overflow="hidden"><svg class="definition-scale" color="black" viewBox="0 0 400 ${alto}"><g class="page-margin">${Array.from({ length: LINHAS_ROLAGEM }, (_, i) => sistema(i)).join("")}</g></svg></svg>`;
})();
const HINARIO_ROLAGEM = { ...hinario, hinos: [...hinario.hinos, HINO_ROLAGEM] };
// `sessionStorage["e2e-sem-partituras"]` faz o app começar como se nenhum pacote com partituras tivesse sido importado.
const STUB = `window.__TAURI_INTERNALS__ = {
  invoke: async (cmd, args) => {
    if (cmd === "carregar_hinario") {
      // "e2e-falha-carga": a carga do conteúdo instalado falha (um erro do Rust) até que o "Remover" (remover_conteudo) volte ao exemplo.
      if (sessionStorage.getItem("e2e-falha-carga") === "1") throw JSON.stringify(["ler", "falha simulada"]);
      const sem = sessionStorage.getItem("e2e-sem-partituras") === "1";
      // "e2e-exemplo": o app começa só com o pacote de exemplo (o caso do primeiro acesso, em que oferece baixar o hinário).
      const rolagem = sessionStorage.getItem("e2e-rolagem") === "1"; // o hino 997 (I-56) só existe com esta marca
      return { hinario: rolagem ? ${JSON.stringify(HINARIO_ROLAGEM)} : ${JSON.stringify(hinario)}, exemplo: sessionStorage.getItem("e2e-exemplo") === "1", partituras: sem ? {} : { do: rolagem ? [999, 997] : [999] } };
    }
    if (cmd === "remover_partituras") {
      window.__removeu = (window.__removeu ?? 0) + 1;
      window.__removeuTom = args.tom;
      sessionStorage.setItem("e2e-sem-partituras", "1"); // depois de remover, o Rust devolve o pacote sem partituras
      return { hinario: ${JSON.stringify(hinario)}, exemplo: false, partituras: {} };
    }
    if (cmd === "remover_conteudo") {
      sessionStorage.removeItem("e2e-falha-carga");
      sessionStorage.setItem("e2e-exemplo", "1"); // depois de remover, o Rust devolve o pacote de exemplo
      return { hinario: ${JSON.stringify(hinario)}, exemplo: true, partituras: {} };
    }
    if (cmd === "ler_partitura") {
      (window.__leituras = window.__leituras ?? []).push(args.pedido.paisagem === true); // cada leitura, com a versão pedida
      if (args.pedido.numero === 997) return ${JSON.stringify(SVG_ROLAGEM)};
      if (args.pedido.numero === 999) {
        // "e2e-falha-partitura": a PRÓXIMA leitura falha (um erro do Rust), e as seguintes dão certo.
        if (sessionStorage.getItem("e2e-falha-partitura") === "1") {
          sessionStorage.removeItem("e2e-falha-partitura");
          throw JSON.stringify(["ler", "falha simulada"]);
        }
        const svg = args.pedido.paisagem === true ? ${JSON.stringify(SVG_PARTITURA_PAISAGEM)} : ${JSON.stringify(SVG_PARTITURA)};
        // "e2e-sem-tempo-nas-notas": a partitura vem como a de um pacote antigo, sem data-t e data-f.
        return sessionStorage.getItem("e2e-sem-tempo-nas-notas") === "1" ? svg.replace(/ data-[tf]="[^"]*"/g, "") : svg;
      }
      throw JSON.stringify(["sem_partitura", String(args.pedido.numero)]);
    }
    // Comandos dos plugins do Tauri (eventos, janela) não têm o que simular: devolvem nulo. Qualquer outro nome desconhecido falha, como falharia o Rust
    // (um comando renomeado no app e esquecido aqui não pode passar em silêncio).
    // "e2e-download-pendurado": o download (plugin http do Tauri) nunca responde, para a fase "baixando" durar.
    if (cmd.startsWith("plugin:http") && sessionStorage.getItem("e2e-download-pendurado") === "1") return new Promise(() => {});
    if (cmd.startsWith("plugin:")) return null;
    throw new Error("comando desconhecido no stub do e2e: " + cmd);
  },
  transformCallback: () => 0,
  metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main", windowLabel: "main" } },
};`;

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const filhos = [];
let perfil = null;

// Encerra o processo e os filhos dele (o Chrome abre vários): sinal para o grupo de processos inteiro.
function encerrar(p, sinal) {
  try {
    if (process.platform === "win32") p.kill(sinal);
    else process.kill(-p.pid, sinal);
  } catch {
    /* já saiu */
  }
}

// O grupo de processos ainda tem alguém vivo? `kill(-pid, 0)` não envia nada: só falha com ESRCH quando o grupo
// esvaziou. O líder (o processo que o Node criou) pode sair antes dos filhos, então olhar só o `exit` dele não basta.
function grupoVivo(p) {
  if (process.platform === "win32") return p.exitCode === null;
  try {
    process.kill(-p.pid, 0);
    return true;
  } catch {
    return false;
  }
}

async function aguardarGrupo(p, ms) {
  const fim = Date.now() + ms;
  while (grupoVivo(p) && Date.now() < fim) await dormir(100);
}

let limpando = null;
function limpar() {
  limpando ??= (async () => {
    for (const p of filhos) encerrar(p, "SIGTERM");
    // O Chrome ainda escreve na pasta do perfil ao sair: espera o grupo inteiro sumir (e, se demorar, força).
    await Promise.all(filhos.map((p) => aguardarGrupo(p, 4000)));
    for (const p of filhos) if (grupoVivo(p)) encerrar(p, "SIGKILL");
    await Promise.all(filhos.map((p) => aguardarGrupo(p, 2000)));
    apagarPerfil();
  })();
  return limpando;
}

// Com `detached: true` o Ctrl-C do terminal não chega mais aos filhos: sem isto, interromper o teste (ou cancelar o job)
// deixaria o Chrome e o Vite órfãos, e o Vite seguiria na porta dele (que é só deste processo).
for (const [sinal, codigo] of [["SIGINT", 130], ["SIGTERM", 143]]) {
  process.on(sinal, async () => {
    await limpar();
    process.exit(codigo);
  });
}

function apagarPerfil() {
  if (perfil) {
    try {
      rmSync(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
    } catch (e) {
      // É só uma pasta temporária: não pode mudar o resultado do teste.
      console.warn(`aviso: não deu para apagar ${perfil}: ${e.code ?? e.message}`);
    }
  }
}

function acharChrome() {
  const candidatos = [process.env.CHROME, "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"].filter(Boolean);
  for (const c of candidatos) {
    try {
      execFileSync(c, ["--version"], { stdio: "ignore" });
      return c;
    } catch {
      /* tenta o próximo */
    }
  }
  throw new Error("Chrome ou Chromium não encontrado (defina CHROME com o caminho do executável)");
}

async function esperarUrl(url, ms) {
  const fim = Date.now() + ms;
  while (Date.now() < fim) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* ainda não subiu */
    }
    await dormir(300);
  }
  throw new Error(`não respondeu a tempo: ${url}`);
}

async function principal() {
  // 1. servidor de desenvolvimento
  // Chama o Vite direto pelo Node (com `npx` ele viraria processo neto e sobraria rodando ao fim do teste).
  const vite = spawn(
    process.execPath,
    [join(RAIZ, "node_modules/vite/bin/vite.js"), "dev", "--port", String(PORTA_VITE), "--strictPort", "--host", "127.0.0.1"],
    { cwd: RAIZ, stdio: "ignore", detached: true },
  );
  filhos.push(vite);
  await esperarUrl(`http://127.0.0.1:${PORTA_VITE}/`, 60000);

  // 2. Chrome mudo. No runner do CI o Chrome às vezes sobe COM O INDEXEDDB QUEBRADO (o `open()` nunca responde, o que derrubava o Gravador): o app já tolera isso, mas o teste não tem como
  // provar nada sobre gravações num navegador assim. Por isso, antes de começar, uma SONDA abre um banco de teste; se não responde, esse Chrome é descartado (com o perfil) e outro sobe, até 3 vezes.
  const abrirChrome = async () => {
    perfil = mkdtempSync(join(tmpdir(), "bm-e2e-"));
    const chrome = spawn(
      acharChrome(),
      ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-features=BackForwardCache", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
        "--window-size=412,915", `--user-data-dir=${perfil}`, `--remote-debugging-port=${PORTA_CHROME}`, "about:blank"],
      { stdio: "ignore", detached: true },
    );
    filhos.push(chrome);
    await esperarUrl(`http://127.0.0.1:${PORTA_CHROME}/json/version`, 30000);
    try {
      console.log(`Chrome: ${(await (await fetch(`http://127.0.0.1:${PORTA_CHROME}/json/version`)).json()).Browser}`); // para comparar o do CI com o da máquina
    } catch {
      /* só informativo */
    }

    // 3. protocolo de depuração do Chrome
    const alvos = await (await fetch(`http://127.0.0.1:${PORTA_CHROME}/json`)).json();
    const ws = new WebSocket(alvos.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    let n = 0;
    const espera = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && espera.has(m.id)) espera.get(m.id)(m);
    };
    const enviar = (method, params = {}) =>
      new Promise((r, rejeitar) => {
        const id = ++n;
        // Sem resposta do Chrome em 30 s, a chamada rejeita com o nome do método: o e2e falha com mensagem em vez de ficar parado até o tempo esgotado do job.
        const limite = setTimeout(() => {
          espera.delete(id);
          rejeitar(new Error(`sem resposta do Chrome a ${method} em 30 s`));
        }, 30000);
        espera.set(id, (m) => {
          clearTimeout(limite);
          r(m);
        });
        ws.send(JSON.stringify({ id, method, params }));
      });
    const av = async (expressao) => {
      const r = await enviar("Runtime.evaluate", { expression: expressao, returnByValue: true, awaitPromise: true });
      if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
      return r.result?.result?.value;
    };
    return { chrome, ws, enviar, av, perfilDele: perfil };
  };
  // O gancho do console (para o diagnóstico do Gravador) é instalado em TODO documento novo, logo na criação: assim o rastro pega a 1ª abertura do banco, que acontece quando a tela inicial monta,
  // bem antes de o teste entrar na aba Gravador.
  const GANCHO_CONSOLE = `(() => { if (window.__avisos) return; window.__avisos = []; for (const nivel of ['warn', 'debug']) { const w = console[nivel].bind(console); console[nivel] = (...a) => { try { window.__avisos.push(nivel + ': ' + a.map((x) => { try { return String(x); } catch { return Object.prototype.toString.call(x); } }).join(' ').slice(0, 200)); if (window.__avisos.length > 400) window.__avisos.shift(); } catch {} w(...a); }; } })()`;
  // A SONDA: o app abre (e cria) o banco `bm-gravacoes` quando a tela inicial monta. A sonda NÃO abre banco nenhum (abrir esse com outra versão ou sem as tabelas estragaria o app): espera o
  // banco do APP aparecer em `indexedDB.databases()`, o que só acontece depois de a abertura dele terminar. Se não aparece em 10 s, esse Chrome é descartado e outro sobe.
  const sondaDoBanco = (av) => av(`new Promise((r) => { const ini = Date.now(); let fim = false; const acabar = (v) => { if (!fim) { fim = true; r(v); } }; setTimeout(() => acabar(false), 10000); const olhar = async () => { if (fim) return; try { const lista = await Promise.race([indexedDB.databases(), new Promise((_, rej) => setTimeout(() => rej(new Error('sem resposta')), 2000))]); if (lista.some((d) => d.name === 'bm-gravacoes')) return acabar(true); } catch {} if (Date.now() - ini > 10000) return acabar(false); setTimeout(olhar, 200); }; olhar(); })`);
  let sessao = null;
  let bancoAbriu = false;
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    sessao = await abrirChrome();
    await sessao.enviar("Page.enable");
    await sessao.enviar("Runtime.enable");
    await sessao.enviar("Page.addScriptToEvaluateOnNewDocument", { source: GANCHO_CONSOLE });
    await sessao.enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
    await esperarUrl(`http://127.0.0.1:${PORTA_VITE}/`, 30000);
    await dormir(1500);
    const idbOk = await sondaDoBanco(sessao.av);
    // BM_E2E_FORCAR_REINICIO=1 finge uma sonda sem resposta na 1ª tentativa: serve para conferir, na máquina, que o reinício do Chrome funciona.
    const simulado = process.env.BM_E2E_FORCAR_REINICIO === "1" && tentativa === 1;
    if (idbOk && !simulado) {
      bancoAbriu = true;
      if (tentativa > 1) console.log(`Chrome com o banco do app funcionando na tentativa ${tentativa}`);
      break;
    }
    const rastroDaSonda = await sessao.av(`(window.__avisos ?? []).slice(-12)`).catch(() => null);
    console.log(`AVISO: o banco do app não abriu neste Chrome (tentativa ${tentativa} de 3): descartando-o e subindo outro. Rastro: ${JSON.stringify(rastroDaSonda)}`);
    sessao.ws.close();
    encerrar(sessao.chrome, "SIGTERM");
    await aguardarGrupo(sessao.chrome, 4000);
    if (grupoVivo(sessao.chrome)) encerrar(sessao.chrome, "SIGKILL");
    await aguardarGrupo(sessao.chrome, 2000);
    try {
      rmSync(sessao.perfilDele, { recursive: true, force: true });
    } catch {
      /* o perfil é temporário: se não der para apagar agora, a limpeza final tenta */
    }
  }
  if (!bancoAbriu) throw new Error("o banco do app (bm-gravacoes) não abriu em 3 tentativas de Chrome: o e2e não tem como seguir");
  const { ws, enviar, av } = sessao;

  await enviar("Page.enable");
  await enviar("Runtime.enable");
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await enviar("Page.addScriptToEvaluateOnNewDocument", { source: STUB });
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/hino/999` });
  await esperarUrl(`http://127.0.0.1:${PORTA_VITE}/hino/999`, 30000);
  await dormir(7000); // primeira compilação das telas pelo Vite
  // Aquece também /ajustes (a compilação a frio da rota passava de 20 s no runner lento e estourava o `?abrir=hinario` mais adiante) e volta ao hino.
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/ajustes` });
  for (let fim = Date.now() + 60000; Date.now() < fim && !(await av(`!!document.getElementById('cartao-aparencia')`).catch(() => false)); ) await dormir(250);
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/hino/999` });
  await esperarUrl(`http://127.0.0.1:${PORTA_VITE}/hino/999`, 30000);
  await dormir(4000); // a tela do hino remonta depois do aquecimento

  const falhas = [];
  const confere = (ok, msg) => {
    if (!ok) falhas.push(msg);
    console.log(`${ok ? "ok    " : "FALHOU"} ${msg}`);
  };

  // 4. A aba Letra tem de existir e mostrar o botão do karaokê antes de a música começar.
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(300);
  confere(await av("!!document.querySelector('.chave-karaoke')"), "botão Karaokê aparece (hino com sincronia)");
  // O andamento no topo da Letra: o botão mostra o valor, abre o painel com o controle da aba Ouvir, mexer nele muda o valor, e a aba Ouvir mostra o mesmo.
  const andamentoDoTopo = () => av(`(() => { const v = document.querySelector('.andamento .valor'); const o = document.querySelector('#painel-ouvir .passo output'); return { valor: v ? Number(v.textContent) : null, ouvir: o ? o.textContent : null }; })()`);
  const a0 = await andamentoDoTopo();
  confere(a0.valor !== null && a0.valor > 0, `o botão do andamento aparece no topo da Letra: ${JSON.stringify(a0)}`);
  await av("document.querySelector('.andamento').click(); 1"); // abre o painel
  await dormir(300);
  const aberto = await av(`document.getElementById('painel-andamento-topo')?.matches(':popover-open') ?? false`);
  confere(aberto, "tocar no botão abre o painel do andamento");
  await av(`[...document.querySelectorAll('#painel-andamento-topo .passo button')].find((b) => b.textContent.trim() === '+5')?.click(); 1`);
  await dormir(300);
  const a1 = await andamentoDoTopo();
  confere(a1.valor === a0.valor + 5, `+5 no painel muda o andamento do botão: ${a0.valor} -> ${a1.valor}`);
  await av(`document.getElementById('painel-andamento-topo')?.hidePopover(); 1`);
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(300);
  const a2 = await andamentoDoTopo();
  confere(a2.ouvir !== null && a2.ouvir.includes(String(a1.valor)), `a aba Ouvir mostra o mesmo andamento: ${JSON.stringify(a2)}`);
  await av(`[...document.querySelectorAll('#painel-ouvir .passo button')].find((b) => b.textContent.trim() === '−5')?.click(); 1`); // volta ao que era
  await dormir(300);
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(300);
  confere((await andamentoDoTopo()).valor === a0.valor, "voltando −5 na aba Ouvir, o botão do topo (na Letra) volta ao valor original");
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(300);

  // 4b. Manter a tela ligada: o botão (olho) está no topo em qualquer aba do hino com som, liga e desliga (e guarda), e com o hino parado a ponte recebe sempre "falso".
  await av(`window.__tela = []; window.BmServico = { iniciar() {}, parar() {}, manterTela(l) { window.__tela.push(l); } }; 1`);
  const tela0 = await av(`(() => { const b = document.getElementById('manter-tela'); return { achou: !!b, ligado: b?.getAttribute('aria-pressed') ?? null }; })()`);
  confere(tela0.achou && tela0.ligado === "false", `o botão de manter a tela ligada aparece na aba Ouvir, desligado: ${JSON.stringify(tela0)}`);
  await av("document.getElementById('manter-tela').click(); 1");
  await dormir(300);
  const tela1 = await av(`({ ligado: document.getElementById('manter-tela').getAttribute('aria-pressed'), guardado: localStorage.getItem('prefs.manter-tela'), ponte: window.__tela })`);
  confere(tela1.ligado === "true" && tela1.guardado === "1" && !tela1.ponte.includes(true), `ligar o botão guarda a escolha e, com o hino parado, não segura a tela: ${JSON.stringify(tela1)}`);
  await av("document.getElementById('manter-tela').click(); 1");
  await dormir(300);
  const tela2 = await av(`({ ligado: document.getElementById('manter-tela').getAttribute('aria-pressed'), guardado: localStorage.getItem('prefs.manter-tela') })`);
  confere(tela2.ligado === "false" && tela2.guardado === "0", `desligar o botão guarda a escolha: ${JSON.stringify(tela2)}`);
  await av(`delete window.BmServico; delete window.__tela; 1`);

  // 5. Amostra o destaque a cada 25 ms ANTES de a música começar, e só então toca e abre a aba Letra, no mesmo instante. Assim a 1ª sílaba ("do",
  // que dura 1 s) é vista por inteiro mesmo num servidor lento: antes, o teste tocava, esperava 0,8 s e só depois começava a amostrar, e com
  // mais de ~0,3 s de atraso (CI carregado) perdia o "do" e falhava a ordem das sílabas, sem nada ter quebrado no app.
  await av(`window.__am = []; window.__t0 = performance.now();
    window.__iv = setInterval(() => {
      const tr = document.querySelector('.trecho');
      const e = document.querySelector('.estrofe.da-vez h2');
      window.__am.push([Math.round(performance.now() - window.__t0), tr ? tr.textContent : null, e ? e.textContent : null]);
    }, 25); 1`);
  // O texto visível é curto ("Play"); o nome acessível diz que é o hino inteiro e CONTÉM o texto visível (rótulo no nome), para não se confundir com "Play: 1st".
  const nomesDoPrincipal = await av(`(() => { const b = document.querySelector('#painel-ouvir button.tocar'); const visivel = b?.querySelector('.texto-tocar')?.textContent?.trim(); return { visivel, nome: b?.getAttribute('aria-label') }; })()`);
  confere(nomesDoPrincipal.visivel === 'Play' && /^Play the whole hymn \d+:\d\d$/.test(nomesDoPrincipal.nome ?? ''), 'botão principal: texto curto "Play" e nome acessível "Play the whole hymn" com a duração: ' + JSON.stringify(nomesDoPrincipal));
  // O círculo de gravar do hino, sem fone (o Chrome do teste não tem), fica desligado como o do Metrônomo (aria-disabled, para o toque chegar) e o toque faz o botão de troca rápida piscar.
  const circuloHino = await av(`(() => { const c = document.getElementById('gravar-com-hino'); return { desligado: c?.getAttribute('aria-disabled') === 'true' && !c.disabled, ajuda: document.getElementById('gravar-com-hino-ajuda')?.textContent ?? '', ajudaSoLeitor: document.getElementById('gravar-com-hino-ajuda')?.classList.contains('so-leitor') === true, piscando: !!document.querySelector('.troca.chamando') }; })()`);
  await av(`document.getElementById('gravar-com-hino').click(); 1`);
  await dormir(150);
  const piscou = await av(`!!document.querySelector('.troca.chamando') && !document.querySelector('.troca.escondido')`);
  confere(circuloHino.desligado && /headphones/.test(circuloHino.ajuda) && circuloHino.ajudaSoLeitor && !circuloHino.piscando && piscou === true, 'hino: o círculo de gravar fica desligado sem fone, com a explicação só para o leitor de tela (fora da vista), e o toque faz o botão de troca rápida piscar: ' + JSON.stringify({ circuloHino, piscou }));
  const clicou = await av(`(() => {
    const b = document.querySelector('#painel-ouvir button.tocar');
    if (!b) return false; b.click(); document.getElementById('aba-letra').click(); return true; })()`);
  confere(clicou, 'botão principal "Tocar" encontrado e clicado (e a aba Letra aberta no mesmo instante)');
  // A pausa é ancorada no que o teste OBSERVA, e não num tempo fixo (que dependeria de atrasos de início que ninguém mede):
  // espera a sílaba "re" da 2ª estrofe aparecer na amostragem e pede a pausa meia batida depois, no meio dela. Essa sílaba dura
  // 2 batidas (1 s); a "mi" só acende 1 s depois do início da "re". (Antes esperava 15 s, depois do fim da música, que dura 12 s:
  // a pausa nem era testada, pois já não havia nada aceso.)
  const estado = (x) => `${x[1]}|${x[2]}`;
  const eRe2 = (x) => x && x[1] === "re" && (x[2] ?? "").includes("2");
  let achouRe2 = false;
  for (let fim = Date.now() + 25000; Date.now() < fim && !achouRe2; ) {
    achouRe2 = eRe2(await av("window.__am.at(-1)"));
    if (!achouRe2) await dormir(25);
  }
  confere(achouRe2, 'a sílaba "re" da 2ª estrofe acendeu (a pausa é pedida no meio da música)');
  await dormir(MS_POR_BATIDA / 2);
  // Lê o instante, o último estado amostrado e clica na MESMA expressão: é o estado exato do momento da pausa.
  const pausa = await av(`(() => {
    const b = document.querySelector('.mini .acao');
    const antes = window.__am.at(-1);
    const ms = Math.round(performance.now() - window.__t0);
    if (b) b.click();
    return { botao: !!b, ms, antes };
  })()`); // pausa pelo miniplayer
  confere(pausa.botao, "botão de pausa do miniplayer encontrado e clicado");
  const msPausa = pausa.ms;
  confere(eRe2(pausa.antes), `o destaque no instante da pausa era a "re" da 2ª estrofe: ${JSON.stringify(pausa.antes?.slice(1))}`);
  await dormir(1500); // a "mi" acenderia 0,5 s depois do clique, se a pausa não congelasse
  const todas = await av("window.__am");
  // Tudo o que foi amostrado depois do clique (com 150 ms de acomodação) tem de ser exatamente o estado do instante da pausa.
  const depois = todas.filter((x) => x[0] >= msPausa + 150);
  const estados = [...new Set(depois.map(estado))];
  confere(depois.length >= 40, `amostras depois da pausa: ${depois.length} (esperado pelo menos 40, ~1 s)`);
  confere(
    estados.length === 1 && estados[0] === estado(pausa.antes),
    `a pausa congela o destaque no estado em que foi pedida (depois dela: ${JSON.stringify(estados)}; antes: ${JSON.stringify(estado(pausa.antes))})`,
  );
  // 5b. Slider de busca (avançar e retroceder). Usa o <input type="range"> como a pessoa usaria: muda o valor e solta (input + change).
  // Cada sílaba dura 1 s (2 batidas a 120 bpm), então o segundo inteiro escolhido cai no começo de uma sílaba, e o teste confere a
  // sílaba e a estrofe 0,7 s depois de continuar, no meio dela.
  const buscar = (seletor, s) =>
    av(`((seletor, s) => {
      const i = document.querySelector(seletor);
      if (!i || i.disabled) return false;
      i.value = s;
      i.dispatchEvent(new Event("input", { bubbles: true }));
      i.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    })(...JSON.parse(atob("${Buffer.from(JSON.stringify([seletor, s])).toString("base64")}")))`);
  const lido = () =>
    av(`({
      tr: document.querySelector('.trecho')?.textContent ?? null,
      est: document.querySelector('.estrofe.da-vez h2')?.textContent ?? null,
      tocando: /pause|pausar/i.test(document.querySelector('.mini .acao')?.getAttribute('aria-label') ?? ''),
      valor: document.querySelector('.mini .busca-entrada')?.getAttribute('aria-valuetext') ?? null,
    })`);
  // A área de toque do slider do miniplayer tem de ficar DENTRO do miniplayer e livre dos outros controles: se invadisse a linha
  // dos botões e do link do hino ou a barra de abas, roubaria toques deles. Ele fica EM CIMA da linha dos botões (I-21): embaixo, o
  // dourado dele ficava a ~0,5rem do traço dourado da aba ativa e se confundia com a barra de abas. Com abas embaixo, ele tem de
  // ficar bem longe delas (pelo menos 2,5rem; no teste são ~3,5rem).
  const geo = await av(`(() => {
    const m = document.querySelector('.mini').getBoundingClientRect();
    const i = document.querySelector('.mini .busca-entrada').getBoundingClientRect();
    const cruza = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const outros = [...document.querySelectorAll('.mini .acao, .mini .info, [role="tablist"] [role="tab"]')].map((e) => e.getBoundingClientRect());
    const linha = document.querySelector('.mini .linha').getBoundingClientRect();
    const abas = document.querySelector('[role="tablist"]')?.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize); // as medidas do app são em rem; o navegador devolve px
    return {
      dentro: i.top >= m.top - 0.5 && i.bottom <= m.bottom + 0.5,
      livre: outros.every((r) => !cruza(i, r)),
      altura: Math.round(i.height),
      emCima: i.bottom <= linha.top + 0.5,
      distanciaDasAbas: abas && abas.top >= i.bottom ? Math.round(((abas.top - i.bottom) / rem) * 100) / 100 : null, // em rem; null: sem abas embaixo (barra lateral)
    };
  })()`);
  confere(geo.dentro && geo.livre && geo.altura >= 20, `a área de toque do slider do miniplayer fica dentro dele e não cobre outros controles: ${JSON.stringify(geo)}`);
  confere(geo.emCima, `o slider do miniplayer fica EM CIMA da linha dos botões: ${JSON.stringify(geo)}`);
  confere(geo.distanciaDasAbas === null || geo.distanciaDasAbas >= 2.5, `o slider fica longe da barra de abas (>= 2,5rem) para não se confundir com ela: ${geo.distanciaDasAbas}rem`);
  // Sem linha separando o miniplayer do resto do app: a divisa é a trilha do slider, no topo dele (pedido do responsável: mais elegante).
  const semLinha = await av(`(() => {
    const m = document.querySelector('.mini');
    const c = getComputedStyle(m);
    const trilho = m.querySelector('.trilho').getBoundingClientRect();
    return { bordaTopo: c.borderTopWidth, bordas: [c.borderRightWidth, c.borderBottomWidth, c.borderLeftWidth], topoDaTrilha: Math.round(((trilho.top - m.getBoundingClientRect().top) / parseFloat(getComputedStyle(document.documentElement).fontSize)) * 100) / 100, // em rem
      larguraDaTrilha: Math.round(trilho.width), larguraDoMini: Math.round(m.getBoundingClientRect().width) };
  })()`);
  confere(semLinha.bordaTopo === "0px" && semLinha.bordas.every((b) => b === "0px"), `o miniplayer não tem borda (sem linha de separação): ${JSON.stringify(semLinha)}`);
  confere(semLinha.larguraDaTrilha === semLinha.larguraDoMini && semLinha.topoDaTrilha <= 0.55, `a trilha do slider faz a divisa: largura toda do miniplayer e logo no topo (${semLinha.topoDaTrilha}rem do topo): ${JSON.stringify(semLinha)}`);
  // Voltar com a música PAUSADA (estava na 2ª estrofe): vai para 0:03 e continua pausada.
  confere(await buscar(".mini .busca-entrada", 3), "slider do miniplayer encontrado e usado (voltar para 0:03 com a música pausada)");
  await dormir(600);
  let e = await lido();
  confere(!e.tocando, "voltar pelo slider com a música pausada mantém a pausa");
  confere(e.tr === "fa", `pausado, voltar pelo slider já move o destaque da letra para o ponto escolhido: ${e.tr} (esperado fa)`);
  confere((e.valor ?? "").startsWith("0:03"), `o slider mostra o ponto escolhido: ${JSON.stringify(e.valor)} (esperado 0:03 ...)`);
  await av("document.querySelector('.mini .acao')?.click(); 1"); // continua
  await dormir(700);
  e = await lido();
  confere(e.tocando, "continuar depois de voltar toca de novo");
  confere(e.tr === "fa" && (e.est ?? "").includes("1"), `a letra acompanha o ponto escolhido: ${e.tr} / ${e.est} (esperado fa / estrofe 1)`);
  // Avançar com a música TOCANDO: vai para 0:08 (a "si" da 2ª estrofe) e segue tocando.
  confere(await buscar(".mini .busca-entrada", 8), "slider do miniplayer: avançar para 0:08 com a música tocando");
  await dormir(700);
  e = await lido();
  confere(e.tocando, "avançar pelo slider com a música tocando segue tocando");
  confere(e.tr === "si" && (e.est ?? "").includes("2"), `a letra acompanha o ponto escolhido: ${e.tr} / ${e.est} (esperado si / estrofe 2)`);
  // O slider da aba Ouvir (o miniplayer some lá, porque os controles completos já estão visíveis).
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(400);
  confere(await buscar("#painel-ouvir .busca-entrada", 2), "slider da aba Ouvir encontrado e usado (voltar para 0:02)");
  await dormir(600);
  const tempoOuvir = await av("document.querySelector('#painel-ouvir .tempos span')?.textContent ?? null");
  confere(tempoOuvir === "0:02", `o tempo da aba Ouvir acompanha o slider: ${JSON.stringify(tempoOuvir)} (esperado "0:02")`);
  // I-18: no player, os botões de pular ficam na linha dos tempos ([⏮] 0:02 … 0:12 [⏭]), com 3rem (48 px) de alvo.
  const pularNoPlayer = await av(`(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const linha = document.querySelector('#painel-ouvir .linha-tempos');
    const filhos = linha ? [...linha.children].map((e) => e.dataset.direcao ?? e.className.split(' ')[0]) : [];
    const medidas = [...document.querySelectorAll('#painel-ouvir .pular')].map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height) / rem; });
    return { filhos, medidas };
  })()`);
  confere(pularNoPlayer.filhos.join(" ") === "anterior tempos proxima" && pularNoPlayer.medidas.every((m) => m >= 3 - 0.01), `I-18: no player, [⏮] tempos [⏭] com alvos de 3rem: ${JSON.stringify(pularNoPlayer)}`);
  // O botão principal do Player diz o que vai fazer: pausar enquanto toca, continuar quando pausado, e não usa aria-pressed (A11Y-001).
  const nomePrincipal = () => av(`(() => { const b = document.querySelector('#painel-ouvir .botao.tocar'); return b ? { nome: b.textContent.replace(/\\s+/g, ' ').trim(), pressed: b.hasAttribute('aria-pressed') } : null; })()`);
  const tocandoP = await nomePrincipal();
  confere(tocandoP && /pausar|pause/i.test(tocandoP.nome) && !tocandoP.pressed, `botão principal tocando: nome diz Pausar e não tem aria-pressed: ${JSON.stringify(tocandoP)}`);
  await av("document.querySelector('#painel-ouvir .botao.tocar').click(); 1");
  await dormir(400);
  const pausadoP = await nomePrincipal();
  confere(pausadoP && /continuar|resume/i.test(pausadoP.nome), `botão principal pausado: nome diz Continuar: ${JSON.stringify(pausadoP)}`);
  await av("document.querySelector('#painel-ouvir .botao.tocar').click(); 1");
  await dormir(400);
  // O polegar NATIVO (transparente) tem de ter o mesmo tamanho do ponto desenhado: o toque e o arraste são mapeados por ele, e se
  // fosse menor o valor escolhido e o ponto divergiriam alguns pixels nas pontas. (O Chrome não informa o tamanho de um polegar
  // nativo pelo estilo, então a medida é de COMPORTAMENTO: com o passo livre, um toque exatamente no ponto que o desenho indicaria
  // para 10% da barra tem de escolher 10% do tempo.)
  const caixa = await av(`(() => {
    const e = document.querySelector('#painel-ouvir .busca-entrada');
    e.step = 'any';
    const r = e.getBoundingClientRect();
    const ponto = parseFloat(getComputedStyle(document.querySelector('#painel-ouvir .busca .ponto')).width);
    return { x: r.left + ponto / 2 + (r.width - ponto) * 0.1, y: r.top + r.height / 2, max: Number(e.max) };
  })()`);
  await enviar("Input.dispatchMouseEvent", { type: "mousePressed", x: caixa.x, y: caixa.y, button: "left", clickCount: 1 });
  const escolhido = Number(await av("document.querySelector('#painel-ouvir .busca-entrada').value"));
  await av("document.querySelector('#painel-ouvir .busca-entrada').step = '1'; 1");
  await enviar("Input.dispatchMouseEvent", { type: "mouseReleased", x: caixa.x, y: caixa.y, button: "left", clickCount: 1 });
  const fracaoEscolhida = escolhido / caixa.max;
  confere(Math.abs(fracaoEscolhida - 0.1) < 0.003, `o toque escolhe o ponto que o desenho indica (esperado 10%, escolheu ${(fracaoEscolhida * 100).toFixed(2)}%)`);
  // A barra tem de usar as cores do TEMA (`--ouro-linha` no preenchimento e no ponto, `--borda` na trilha), e não o azul do controle
  // nativo do sistema: as cores mudam em cada tema, então a conferência é contra as variáveis, não contra um valor fixo.
  const cores = await av(`(() => {
    const cor = (v) => { const d = document.createElement('i'); d.style.color = v; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
    const fundo = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundColor : null; };
    return { ouro: cor('var(--ouro-linha)'), borda: cor('var(--borda)'), preenchimento: fundo('#painel-ouvir .busca .preenchido'),
             ponto: fundo('#painel-ouvir .busca .ponto'), trilha: fundo('#painel-ouvir .busca .trilho') };
  })()`);
  confere(
    cores.preenchimento === cores.ouro && cores.ponto === cores.ouro && cores.trilha === cores.borda,
    `a barra de progresso usa as cores do tema (preenchimento e ponto = ouro-linha, trilha = borda): ${JSON.stringify(cores)}`,
  );
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(400);
  confere(
    (await av(`(() => { const e = document.querySelector('.mini .busca .preenchido'); return e ? getComputedStyle(e).backgroundColor : null; })()`)) === cores.ouro,
    "o fio do miniplayer usa o ouro-linha do tema",
  );
  // I-18: pular uma parte inteira pelo miniplayer. O 999 no hino todo tem duas partes: a 1ª vez de 0 a 5 s e a 2ª de 7 a 12 s (depois da pausa de 2 s).
  // Os botões ficam ao redor do play ([⏮ ▶ ⏭]), com pelo menos 2.75rem (44 px) de alvo, e dizem o destino no nome ("Próxima parte: Segunda vez").
  const pular = (direcao) => av(`(() => { const b = document.querySelector('.mini .pular[data-direcao="${direcao}"]'); if (!b || b.disabled) return false; b.click(); return true; })()`);
  const tempoDoMini = () => av("document.querySelector('.mini .tempo')?.textContent.replace(/\\s+/g, ' ').trim() ?? null");
  confere(await buscar(".mini .busca-entrada", 1), "I-18: slider do miniplayer levado a 0:01 (1ª vez) antes de pular");
  await dormir(400);
  const botoesPular = await av(`(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const grupo = [...document.querySelectorAll('.mini .controles > *')].map((e) => e.classList.contains('pular') ? e.dataset.direcao : e.classList.contains('acao') ? 'play' : '?');
    const medidas = [...document.querySelectorAll('.mini .pular')].map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height) / rem; });
    const proxima = document.querySelector('.mini .pular[data-direcao="proxima"]');
    return { grupo, medidas, nome: proxima?.getAttribute('aria-label') ?? null, dica: proxima?.getAttribute('title') ?? null };
  })()`);
  confere(botoesPular.grupo.join(" ") === "anterior play proxima", `I-18: os botões de pular ficam ao redor do play: ${JSON.stringify(botoesPular)}`);
  confere(botoesPular.medidas.length === 2 && botoesPular.medidas.every((m) => m >= 2.75 - 0.01), `I-18: alvos de toque dos botões de pular >= 2.75rem: ${JSON.stringify(botoesPular.medidas)}`);
  confere(/^(Próxima parte|Next part|Parte siguiente): (Segunda vez|Second time|Segunda vez)$/.test(botoesPular.nome ?? "") && botoesPular.dica === botoesPular.nome, `I-18: o nome do botão diz o destino: ${JSON.stringify(botoesPular)}`);
  // Num celular de 360 px, com os três botões ao redor do play e o ■, um título longo não passa de duas linhas (reticências) e o tempo com o
  // nome mais longo da parte não passa de duas (a parte e o tempo descem inteiros). Mede numa cópia da linha (as mesmas classes, então o mesmo
  // estilo), para não mexer no texto que o Svelte controla.
  await enviar("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await dormir(300);
  const em360 = await av(`(() => {
    const mini = document.querySelector('.mini');
    const copia = mini.querySelector('.linha').cloneNode(true);
    mini.append(copia);
    const titulo = copia.querySelector('.titulo'), tempo = copia.querySelector('.tempo');
    const linhas = (el, texto, html) => { if (html) el.innerHTML = html; else el.textContent = 'X'; const uma = el.getBoundingClientRect().height; if (html) el.innerHTML = texto; else el.textContent = texto; return Math.round(el.getBoundingClientRect().height / uma); };
    const longo = '999 · Mais perto quero estar, meu Deus, de ti, ainda que seja a dor';
    const r = {
      largura: Math.round(copia.querySelector('.info').getBoundingClientRect().width),
      tituloLinhas: linhas(titulo, longo),
      tempoLinhas: linhas(tempo, '<span class="' + tempo.firstElementChild.className + '">Third time · final ·</span> <span class="' + tempo.firstElementChild.className + '">10:12 / 12:40</span>', '<span class="' + tempo.firstElementChild.className + '">X</span>'),
    };
    copia.remove();
    return r;
  })()`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(300);
  confere(em360.tituloLinhas <= 2 && em360.tempoLinhas <= 2, `I-18: a 360 px, com os botões de pular, o título fica em até 2 linhas e o tempo em até 2: ${JSON.stringify(em360)}`);
  // Tocando: a próxima leva ao início da 2ª vez e segue tocando.
  confere(await pular("proxima"), "I-18: \"Próxima parte\" do miniplayer tocado, com a música tocando");
  await dormir(600);
  e = await lido();
  let tempoPulo = await tempoDoMini();
  confere(e.tocando, "I-18: pular para a próxima parte com a música tocando segue tocando");
  confere(/^(Segunda vez|Second time) · 0:0[78] \//.test(tempoPulo ?? ""), `I-18: o tempo do miniplayer passa à 2ª vez: ${JSON.stringify(tempoPulo)}`);
  confere((e.valor ?? "").startsWith("0:07") && e.tr === "la" && (e.est ?? "").includes("2"), `I-18: barra no início da 2ª vez e a letra na estrofe 2: ${JSON.stringify(e)}`);
  // Logo depois (a menos de 2 s do início da parte), o anterior volta à 1ª vez.
  confere(await pular("anterior"), "I-18: \"Parte anterior\" tocado logo depois de pular");
  await dormir(500);
  e = await lido();
  confere(e.tocando && (e.valor ?? "").startsWith("0:00") && (e.est ?? "").includes("1"), `I-18: o anterior, a menos de 2 s do início da 2ª, volta à 1ª vez: ${JSON.stringify(e)}`);
  // Pausado: a próxima fica pausada no início da 2ª, com a 1ª linha da estrofe 2 acesa.
  await av("document.querySelector('.mini .acao')?.click(); 1");
  await dormir(400);
  confere(await pular("proxima"), "I-18: \"Próxima parte\" tocado com a música pausada");
  await dormir(600);
  e = await lido();
  const linhaAcesa = await av("document.querySelector('.estrofe.da-vez p.acesa')?.id ?? null");
  confere(!e.tocando && (e.valor ?? "").startsWith("0:07"), `I-18: pausado, pular mantém a pausa no início da 2ª vez: ${JSON.stringify(e)}`);
  confere(linhaAcesa === "linha-2-0" && e.tr === "la", `I-18: pausado, pular já acende a 1ª linha da estrofe 2: ${JSON.stringify({ linhaAcesa, tr: e.tr })}`);
  // Na 2ª (a última), a próxima fica desabilitada; o anterior segue habilitado.
  const naUltima = await av(`[...document.querySelectorAll('.mini .pular')].map((b) => b.dataset.direcao + ':' + b.disabled).join(' ')`);
  confere(naUltima === "anterior:false proxima:true", `I-18: na última parte a próxima fica desabilitada: ${naUltima}`);
  await av("document.querySelector('.mini .acao')?.click(); 1"); // continua, como estava
  await dormir(300);
  // I-16: repetir um trecho em laço. O 999 tem compassos de 4 batidas (2 s) na vez normal: 0-2 s, 2-4 s e 4-5 s. Com a música pausada (o instante
  // marcado é exato), o início marcado em 0:02 fica no começo do compasso 2 e o fim marcado em 0:03,5 vai ao fim dele (0:04): o laço repete "mi" e "fa".
  await av("document.querySelector('.mini .acao')?.click(); 1"); // pausa
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(400);
  const laco = () => av(`(() => {
    const b = document.querySelector('#painel-ouvir .laco');
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const r = b?.getBoundingClientRect();
    return { existe: !!b, estado: b?.dataset.estado ?? null, nome: b?.getAttribute('aria-label') ?? null, texto: b?.textContent.trim() ?? null, titulo: b?.getAttribute("title") ?? null,
      alvo: r ? Math.min(r.width, r.height) / rem : 0, aviso: document.querySelector('#painel-ouvir .aviso-laco')?.textContent ?? null,
      barra: document.querySelector('#painel-ouvir .busca-entrada')?.getAttribute('aria-valuetext') ?? null, faixa: !!document.querySelector('#painel-ouvir .faixa-laco') };
  })()`);
  const tocarLaco = () => av("document.querySelector('#painel-ouvir .laco')?.click(); 1");
  let l = await laco();
  confere(l.existe && l.estado === "inicio" && l.texto === "" && l.titulo === "Mark start" && l.alvo >= 2.75 - 0.01 && !l.faixa, `I-16: o botão do laço aparece no player como "Mark start", com alvo >= 2.75rem: ${JSON.stringify(l)}`);
  confere(await buscar("#painel-ouvir .busca-entrada", 2), "I-16: barra levada a 0:02 (pausado)");
  await dormir(500);
  await tocarLaco();
  await dormir(300);
  l = await laco();
  confere(l.estado === "fim" && l.texto === "" && l.titulo === "Mark end" && /0:02/.test(l.nome ?? "") && /0:02/.test(l.aviso ?? ""), `I-16: marcado o início, o botão passa a "Mark end" e avisa o início: ${JSON.stringify(l)}`);
  // Fim antes do início: não liga, avisa e fica em "Mark end".
  confere(await buscar("#painel-ouvir .busca-entrada", 1), "I-16: barra levada a 0:01 (antes do início)");
  await dormir(500);
  await tocarLaco();
  await dormir(300);
  l = await laco();
  confere(l.estado === "fim" && /before the start/.test(l.aviso ?? "") && !l.faixa, `I-16: fim antes do início não liga, avisa e fica em "Mark end": ${JSON.stringify(l)}`);
  await av(`(() => { const i = document.querySelector('#painel-ouvir .busca-entrada'); i.step = 'any'; return 1; })()`);
  confere(await buscar("#painel-ouvir .busca-entrada", 3.5), "I-16: barra levada a 0:03,5");
  await dormir(500);
  await tocarLaco();
  await dormir(500);
  l = await laco();
  confere(l.estado === "desligar" && l.texto === "" && l.titulo === "Turn off repeat" && /0:02 to 0:04/.test(l.nome ?? "") && /0:02 to 0:04/.test(l.aviso ?? ""), `I-16: marcado o fim, liga de 0:02 a 0:04 (ajustado ao compasso) e o botão passa a "Turn off repeat": ${JSON.stringify(l)}`);
  confere(l.faixa && /repeating from 0:02 to 0:04/.test(l.barra ?? ""), `I-16: a barra do player desenha a faixa e diz "repeating from 0:02 to 0:04": ${JSON.stringify(l)}`);
  // Tocando, na aba Letra: a sílaba acesa vai "mi" → "fa" → "mi" → "fa" (estrofe 1) e a barra nunca passa de 0:04.
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(400); // o miniplayer só aparece fora da aba Ouvir
  await av("document.querySelector('.mini .acao')?.click(); 1");
  const amostrasLaco = [];
  for (let fim = Date.now() + 5500; Date.now() < fim; ) {
    amostrasLaco.push(await av(`[document.querySelector('.trecho')?.textContent ?? null, document.querySelector('.estrofe.da-vez h2')?.textContent ?? '', document.querySelector('.mini .busca-entrada')?.getAttribute('aria-valuetext') ?? '']`));
    await dormir(100);
  }
  const silabasLaco = amostrasLaco.map((x) => x[0]).filter((s, i, todas) => s !== null && s !== todas[i - 1]);
  const segundosLaco = amostrasLaco.map((x) => { const m = /^(\d+):(\d\d)/.exec(x[2]); return m ? Number(m[1]) * 60 + Number(m[2]) : -1; });
  confere(silabasLaco.join(" ").includes("mi fa mi fa") && silabasLaco.every((s) => s === "mi" || s === "fa") && amostrasLaco.every((x) => x[1].includes("1")), `I-16: em laço a sílaba vai mi → fa → mi → fa: ${JSON.stringify(silabasLaco)}`);
  confere(segundosLaco.every((s) => s >= 2 && s <= 4), `I-16: em laço a barra fica entre 0:02 e 0:04: ${JSON.stringify([...new Set(segundosLaco)])}`);
  // O miniplayer só mostra: a faixa no fio da barra (com moldura, não só cor) e o ícone de repetir no tempo; nada de botão novo.
  const mini = await av(`(() => {
    const f = document.querySelector('.mini .faixa-laco');
    return { faixa: !!f, moldura: f ? parseFloat(getComputedStyle(f).borderTopWidth) > 0 : false, icone: !!document.querySelector('.mini .tempo .repetindo svg'),
      lido: document.querySelector('.mini .tempo')?.textContent ?? '', botoes: document.querySelectorAll('.mini button').length, laco: !!document.querySelector('.mini .laco') };
  })()`);
  confere(mini.faixa && mini.moldura && mini.icone && /repeating from 0:02 to 0:04/.test(mini.lido) && !mini.laco && mini.botoes === 4, `I-16: o miniplayer mostra a faixa e o ícone, sem controle novo: ${JSON.stringify(mini)}`);
  // A 360 px, com o ícone no tempo, o tempo do miniplayer não passa de duas linhas.
  await enviar("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await dormir(300);
  const linhasLaco = await av(`(() => {
    // As linhas do que se VÊ: os textos fora do .so-leitor e o ícone.
    const tempo = document.querySelector('.mini .tempo');
    const caixas = [...tempo.querySelectorAll('svg')].map((e) => e.getBoundingClientRect());
    const w = document.createTreeWalker(tempo, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.parentElement.closest('.so-leitor') || !n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n); caixas.push(...r.getClientRects());
    }
    const centros = caixas.map((x) => (x.top + x.bottom) / 2).sort((a, b) => a - b);
    return centros.filter((c, i) => i === 0 || c - centros[i - 1] > 6).length;
  })()`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(300);
  confere(linhasLaco <= 2, `I-16: a 360 px, o tempo do miniplayer com o ícone de repetir fica em até 2 linhas: ${linhasLaco}`);
  // Pausar congela o laço (a sílaba e a barra param) e ele segue ligado.
  await av("document.querySelector('.mini .acao')?.click(); 1");
  await dormir(300);
  const congelado = [];
  for (let i = 0; i < 10; i++) {
    congelado.push(await av(`(document.querySelector('.trecho')?.textContent ?? '') + '|' + (document.querySelector('.mini .busca-entrada')?.getAttribute('aria-valuetext') ?? '')`));
    await dormir(150);
  }
  confere(new Set(congelado).size === 1 && !!(await av("!!document.querySelector('.mini .faixa-laco')")), `I-16: pausar congela o laço e ele segue ligado: ${JSON.stringify([...new Set(congelado)])}`);
  // Desligar (no player): sem aviso, e a música segue além do fim do trecho.
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(300);
  await tocarLaco();
  await dormir(400);
  l = await laco();
  confere(l.estado === "inicio" && l.aviso === "" && !l.faixa && !/repeating/.test(l.barra ?? ""), `I-16: desligar volta a "Mark start", sem aviso e sem faixa: ${JSON.stringify(l)}`);
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(400);
  await av("document.querySelector('.mini .acao')?.click(); 1");
  await dormir(2600);
  const passou = await av("document.querySelector('.mini .busca-entrada')?.getAttribute('aria-valuetext') ?? ''");
  confere(/^0:0[4-9]/.test(passou), `I-16: desligado, a música segue além de 0:04: ${JSON.stringify(passou)}`);
  // Ligado de novo, uma busca pelo miniplayer para FORA do trecho desliga o laço e avisa (role=status no miniplayer).
  await av("document.querySelector('.mini .acao')?.click(); document.getElementById('aba-ouvir').click(); 1"); // pausa
  await dormir(400);
  await buscar("#painel-ouvir .busca-entrada", 2);
  await dormir(500);
  await tocarLaco();
  await dormir(300);
  await buscar("#painel-ouvir .busca-entrada", 3.5);
  await dormir(500);
  await tocarLaco();
  await dormir(500);
  confere((await laco()).estado === "desligar", "I-16: laço ligado de novo (0:02 a 0:04)");
  // I-66: "Acelerar" no laço (0:02 a 0:04 a 120 bpm, voltas de 2 s a 100%). Com 1 volta por degrau (padrão: 10%), parte de 70% e sobe a cada volta
  // (80%, 90%, 100%) e segue em 100%. A leitura "lap N · X%" muda a cada volta; o role=status anuncia só a TROCA de degrau (e nada em 100%).
  const subida = () => av(`(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const alvo = (e) => { const r = e?.getBoundingClientRect(); return r ? Math.min(r.width, r.height) / rem : 0; };
    const raiz = document.querySelector('#painel-ouvir .laco-do-trecho');
    const chave = raiz?.querySelector('input[role="switch"]');
    return { chave: !!chave, ligada: chave?.checked ?? null, alvoChave: alvo(chave?.closest('label')), leitura: raiz?.querySelector('.leitura-degrau')?.textContent ?? null,
      selects: raiz ? [...raiz.querySelectorAll('select')].length : 0, modal: !!raiz?.querySelector('dialog[open]'), resumo: raiz?.querySelector('.resumo-subida')?.textContent.replace(/[\s›]+$/, '').trim() ?? null,
      linha: (() => { const l = raiz?.querySelector('.linha-subida'); const b = raiz?.querySelector('.resumo-subida'); const c = raiz?.querySelector('.subir'); return l ? { alvoResumo: alvo(b), mesmaLinha: b && c ? Math.abs(b.getBoundingClientRect().top - c.getBoundingClientRect().top) < 8 : null, altura: l.getBoundingClientRect().height / rem, ajudaFora: !!raiz.querySelector('.subida > .ajuda-subida, .linha-subida ~ .ajuda-subida') } : null; })(),
      grupos: raiz ? [...raiz.querySelectorAll('.ajustes-subida .ajuste')].map((g) => ({ nome: g.querySelector('.rotulo-ajuste')?.textContent.trim(), opcoes: [...g.querySelectorAll('input[type=radio], button')].length,
        alvos: [...g.querySelectorAll('.segmentado label, .passo button')].map(alvo), pontas: [...g.querySelectorAll('.passo button')].map((b) => b.getAttribute('aria-disabled')), marcada: g.querySelector('input:checked')?.value ?? g.querySelector('output')?.textContent })) : [],
      barra: document.querySelector('#painel-ouvir .busca-entrada')?.getAttribute('aria-valuetext') ?? '', faixa: !!document.querySelector('#painel-ouvir .faixa-laco') };
  })()`);
  let sb = await subida();
  confere(sb.chave && sb.ligada === false && sb.leitura === null && sb.selects === 0 && sb.grupos.length === 0 && sb.alvoChave >= 2.75 - 0.01, `I-66: com o laço ligado aparece o interruptor "Acelerar" (desligado, alvo >= 2.75rem), sem ajustes: ${JSON.stringify(sb)}`);
  await av(`(() => { const el = document.querySelector('#painel-ouvir .laco-do-trecho .so-leitor'); window.__degraus = []; new MutationObserver(() => window.__degraus.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true }); return 1; })()`);
  await av("document.querySelector('#painel-ouvir .laco-do-trecho input[role=\"switch\"]').click(); 1");
  await dormir(500);
  sb = await subida();
  confere(sb.resumo === "70% · 10% · 2×" && !sb.modal && sb.grupos.length === 0 && sb.linha?.alvoResumo >= 2.75 - 0.01 && sb.linha.mesmaLinha && !sb.linha.ajudaFora, `I-66: ligado, o card tem só a linha com o interruptor e o resumo "70% · 10% · 2×" (sem ajustes nem ajuda): ${JSON.stringify(sb)}`);
  await av("document.querySelector('#painel-ouvir .resumo-subida').click(); 1");
  await dormir(300);
  await av(`(() => { document.querySelector('#painel-ouvir .ajustes-subida .passo button[aria-label^="Decrease"], #painel-ouvir .ajustes-subida .passo button[aria-label^="Diminuir"]').click(); return 1; })()`); // 2 voltas, o padrão, para 1
  await dormir(600);
  sb = await subida();
  confere(sb.ligada === true && sb.modal && sb.resumo === "70% · 10% · 1×" && sb.leitura === "lap 1 · 70%" && sb.selects === 0 && sb.grupos.length === 3 && sb.grupos.map((g) => g.opcoes).join() === "9,2,2" && sb.grupos.every((g) => g.alvos.every((x) => x >= 2.75 - 0.01)) && sb.grupos[0].marcada === "0.7" && sb.grupos[2].marcada === "1" && sb.grupos[2].pontas.join() === "true," && sb.faixa, `I-66: ligado, lê "lap 1 · 70%" e mostra partida (9 opções, de 50% a 90%), degrau (2) e voltas (− [n] +), tudo com alvos >= 2.75rem, com o laço marcado: ${JSON.stringify(sb)}`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 320, height: 800, deviceScaleFactor: 1, mobile: true });
  await dormir(300);
  const estreitoModal = await av(`(() => { const r = document.querySelector('#painel-ouvir .ajustes-subida')?.getBoundingClientRect(); return { rolagem: document.documentElement.scrollWidth - document.documentElement.clientWidth, esq: r?.left ?? -1, dir: r ? window.innerWidth - r.right : -1, interna: (() => { const d = document.querySelector('#painel-ouvir dialog[open]'); return d ? d.scrollWidth - d.clientWidth : -1; })() }; })()`);
  await av("document.querySelector('#painel-ouvir dialog .fechar').click(); 1");
  await dormir(300);
  const focoResumo = await av("document.activeElement?.classList.contains('resumo-subida') ?? false");
  const estreito = await av(`(() => { const r = document.querySelector('#painel-ouvir .linha-subida')?.getBoundingClientRect(); return { rolagem: document.documentElement.scrollWidth - document.documentElement.clientWidth, esq: r?.left ?? -1, dir: r ? window.innerWidth - r.right : -1, modalAberta: !!document.querySelector('#painel-ouvir dialog[open]'), modal: estreitoModal }; })()`.replace("modal: estreitoModal", "modal: " + JSON.stringify(estreitoModal)));
  confere(focoResumo === true && estreito.modalAberta === false, `I-66: Fechar fecha a modal e o foco volta ao botão de resumo: ${JSON.stringify({ focoResumo, estreito })}`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(300);
  confere(estreito.esq >= 0 && estreito.dir >= 0 && estreito.rolagem <= 0 && estreito.modal.interna <= 0 && estreito.modal.esq >= 0 && estreito.modal.dir >= 0, `I-66: a 320 px a linha do card e a modal com os ajustes cabem sem rolagem horizontal: ${JSON.stringify(estreito)}`);
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(400);
  await av("document.querySelector('.mini .acao')?.click(); 1"); // toca
  await av("document.getElementById('aba-ouvir').click(); 1");
  await av("document.querySelector('#painel-ouvir .resumo-subida').click(); 1"); // a leitura "volta N" está dentro da modal; ela não pausa o som
  await dormir(200);
  const leituras = [];
  const barras = [];
  for (let fim = Date.now() + 12500; Date.now() < fim; ) {
    const x = await subida();
    leituras.push(x.leitura);
    barras.push(x.barra);
    await dormir(100);
  }
  const vistas = leituras.filter((v, i, todas) => v !== null && v !== todas[i - 1]);
  const segundosSubida = barras.map((b) => { const m = /^(\d+):(\d\d)/.exec(b); return m ? Number(m[1]) * 60 + Number(m[2]) : -1; });
  confere(vistas.slice(0, 4).join(" > ") === "lap 1 · 70% > lap 2 · 80% > lap 3 · 90% > lap 4 · 100%" && /^lap [5-9] · 100%$/.test(vistas.at(-1) ?? ""), `I-66: a leitura sobe volta a volta e segue em 100%: ${JSON.stringify(vistas)}`);
  confere(segundosSubida.every((x) => x >= 2 && x <= 4), `I-66: nas voltas lentas a barra fica entre 0:02 e 0:04 (sem salto): ${JSON.stringify([...new Set(segundosSubida)])}`);
  const anuncios = (await av("window.__degraus")).filter((v) => v !== "");
  confere(anuncios.join(" | ") === ["70%", "80%", "90%", "100%"].map((p) => `Repeating at ${p} of the chosen tempo.`).join(" | "), `I-66: o role=status anuncia só a troca de degrau, uma vez cada: ${JSON.stringify(anuncios)}`);
  await av("document.querySelector('#painel-ouvir dialog .fechar').click(); 1");
  await dormir(200);
  // Sair do modo não perde o laço marcado.
  await av("document.querySelector('#painel-ouvir .laco-do-trecho input[role=\"switch\"]').click(); 1");
  await dormir(600);
  sb = await subida();
  l = await laco();
  confere(sb.ligada === false && sb.leitura === null && sb.grupos.length === 0 && l.estado === "desligar" && sb.faixa, `I-66: desligar "Acelerar" mantém o laço marcado, sem leitura nem ajustes: ${JSON.stringify({ sb, estado: l.estado })}`);
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(400);
  await av("document.querySelector('.mini .acao')?.click(); 1"); // pausa, como o teste seguinte espera
  await dormir(300);
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(300);
  confere(await buscar(".mini .busca-entrada", 8), "I-16: barra do miniplayer levada a 0:08, fora do trecho");
  await dormir(700);
  const fora = await av(`({ aviso: document.querySelector('.mini [role="status"]')?.textContent ?? null, faixa: !!document.querySelector('.mini .faixa-laco'), valor: document.querySelector('.mini .busca-entrada')?.getAttribute('aria-valuetext') ?? '' })`);
  confere(fora.aviso === "Repeat turned off: the music left the section." && !fora.faixa && fora.valor.startsWith("0:08"), `I-16: buscar fora do trecho desliga o laço e avisa: ${JSON.stringify(fora)}`);
  await buscar(".mini .busca-entrada", 1);
  await dormir(500);
  await av("document.querySelector('.mini .acao')?.click(); 1"); // continua, como os testes seguintes esperam
  await av("document.querySelector('.chave-karaoke')?.click(); 1"); // desliga
  await dormir(400);
  confere((await av("document.querySelectorAll('.trecho').length")) === 0, "com o botão desligado nada fica aceso");
  // Duas soltas seguidas (é o que a seta do teclado segurada faz): vale a ÚLTIMA. A segunda chega com o reagendamento da primeira
  // ainda em curso e não pode ser descartada em silêncio (a barra voltaria ao ponto antigo e a pessoa acharia que não funcionou).
  await av(`(() => {
    const i = document.querySelector('.mini .busca-entrada');
    for (const v of [2, 6]) {
      i.value = v;
      i.dispatchEvent(new Event("input", { bubbles: true }));
      i.dispatchEvent(new Event("change", { bubbles: true }));
    }
  })()`);
  await dormir(900);
  const aposDuas = await av("document.querySelector('.mini .busca-entrada')?.getAttribute('aria-valuetext') ?? null");
  confere((aposDuas ?? "").startsWith("0:06"), `duas soltas seguidas: vale a última (0:06): ${JSON.stringify(aposDuas)}`);
  // Corrida: soltar o slider e tocar em Parar logo em seguida, com o áudio ainda reagendando, tem de parar tudo e SEM aviso de
  // erro falso (antes, o reagendamento lia o hino que o Parar já tinha esquecido e mostrava uma falha de áudio que não existiu).
  const corrida = await av(`(() => {
    const i = document.querySelector('.mini .busca-entrada');
    const parar = [...document.querySelectorAll('.mini .acao')].at(-1);
    if (!i || !parar) return false;
    i.value = 5;
    i.dispatchEvent(new Event("input", { bubbles: true }));
    i.dispatchEvent(new Event("change", { bubbles: true }));
    parar.click();
    return true;
  })()`);
  confere(corrida, "slider solto e Parar tocado logo em seguida");
  await dormir(1200);
  confere(!(await av("!!document.querySelector('.mini')")), "Parar logo depois de soltar o slider para tudo (o miniplayer some)");
  confere(!(await av("!!document.querySelector('.aviso.erro')")), "Parar durante o reagendamento não mostra erro falso");
  // Aparência da letra (I-04): aumentar o tamanho e centralizar mudam a letra na hora e ficam salvos no aparelho.
  const fonteAntes = await av("parseFloat(getComputedStyle(document.querySelector('.estrofe p')).fontSize)");
  const clicouAparencia = await av(`(() => {
    const botoes = [...document.querySelectorAll('#painel-letra .barra-letra button')];
    const por = (re) => botoes.find((b) => re.test(b.getAttribute('aria-label') ?? ''));
    const mais = por(/increase/i), centralizar = por(/center/i);
    if (!mais || !centralizar) return false;
    mais.click();
    centralizar.click();
    return true;
  })()`);
  confere(clicouAparencia, "controles de tamanho e alinhamento da letra encontrados e usados");
  await dormir(200);
  const aparencia = await av(`({
    fonte: parseFloat(getComputedStyle(document.querySelector('.estrofe p')).fontSize),
    alinha: getComputedStyle(document.querySelector('.letra')).textAlign,
    salvo: localStorage.getItem('prefs.letra'),
  })`);
  confere(aparencia.fonte > fonteAntes, `aumentar o tamanho cresce a letra: ${fonteAntes} → ${aparencia.fonte} px`);
  confere(aparencia.alinha === "center", `centralizar muda o alinhamento da letra: ${aparencia.alinha}`);
  confere(aparencia.salvo === '{"passo":2,"alinhamento":"centro"}', `a escolha fica salva no aparelho: ${aparencia.salvo}`);
  // Alto contraste (I-06) com o aparelho no ESCURO: o escuro "do sistema" de cada estilo tem seletor mais específico (0,3,0) que o bloco
  // do modo (0,2,0) e o venceria se o :not(...) não o excluísse. Só um navegador de verdade confere isso (a cascata não é texto).
  await enviar("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
  const cascata = await av(`(() => {
    const r = document.documentElement;
    const v = (nome) => getComputedStyle(r).getPropertyValue(nome).trim();
    const saida = {};
    delete r.dataset.tema; delete r.dataset.estilo;
    saida.controleEscuro = v('--fundo'); // sem o modo, o aparelho no escuro tem de dar o escuro (prova que a emulação vale)
    for (const estilo of ['normal', 'pergaminho', 'marinho']) {
      if (estilo === 'normal') delete r.dataset.estilo; else r.dataset.estilo = estilo;
      r.dataset.tema = 'alto-contraste';
      saida[estilo] = [v('--fundo'), v('--texto'), v('--ouro')].join(' ');
    }
    delete r.dataset.tema; delete r.dataset.estilo;
    return saida;
  })()`);
  await enviar("Emulation.setEmulatedMedia", { features: [] });
  confere(cascata.controleEscuro === "#10151d", `controle: com o aparelho no escuro e sem o modo, vale o escuro normal: ${cascata.controleEscuro}`);
  for (const estilo of ["normal", "pergaminho", "marinho"]) {
    confere(cascata[estilo] === "#000000 #ffff00 #ffff00", `alto contraste vence o escuro do sistema no estilo ${estilo}: ${cascata[estilo]}`);
  }
  await av("clearInterval(window.__iv); 1");
  const am = await av("window.__am");

  // 5c. Aba Partitura (I-08), no hino 999 (que tem áudio e partitura): as abas são Ouvir, Letra e Partitura.
  const abas = await av("[...document.querySelectorAll('[role=\"tab\"]')].map((t) => t.id)");
  confere(JSON.stringify(abas) === '["aba-ouvir","aba-letra","aba-partitura"]', `hino com áudio e partitura: abas ${JSON.stringify(abas)}`);
  await av("document.getElementById('aba-partitura').click(); 1");
  await dormir(800);
  const p1 = await av(`(() => {
    const svg = document.querySelector('#painel-partitura .folha svg');
    const cor = (e, p) => getComputedStyle(e)[p];
    return {
      painelVisivel: !document.getElementById('painel-partitura').hidden,
      svg: !!svg,
      overflow: svg?.getAttribute('overflow') ?? null,
      id: svg?.querySelector('g')?.id ?? null,
      regiao: document.querySelector('#painel-partitura .rolagem')?.getAttribute('role') ?? null,
      foco: document.querySelector('#painel-partitura .rolagem')?.tabIndex ?? null,
      rotulo: document.querySelector('#painel-partitura .folha')?.getAttribute('aria-label') ?? null,
      larguraDaFolha: Math.round(document.querySelector('#painel-partitura .folha').getBoundingClientRect().width),
      larguraDaRegiao: Math.round(document.querySelector('#painel-partitura .rolagem').getBoundingClientRect().width),
      paginaLargaDemais: document.documentElement.scrollWidth > window.innerWidth,
      zoomSalvo: localStorage.getItem('prefs.partitura'),
    };
  })()`);
  confere(p1.painelVisivel && p1.svg, `a partitura aparece no painel da aba: ${JSON.stringify({ painelVisivel: p1.painelVisivel, svg: p1.svg })}`);
  confere(p1.overflow === "hidden" && (p1.id ?? "").startsWith("bm-p-"), `o SVG entregue tem overflow hidden e id com o prefixo do app: ${p1.overflow} / ${p1.id}`);
  confere(p1.regiao === "region" && p1.foco === 0 && (p1.rotulo ?? "").includes("999"), `a região que rola é focável pelo teclado e tem nome: ${p1.regiao} / tabIndex ${p1.foco} / ${p1.rotulo}`);
  confere(p1.larguraDaFolha <= p1.larguraDaRegiao + 1 && !p1.paginaLargaDemais, `a 100% a partitura cabe na tela, sem rolar de lado (folha ${p1.larguraDaFolha}, região ${p1.larguraDaRegiao})`);
  // A fonte Leipzig (embarcada no app) é carregada quando o SVG pede o texto nela.
  const fonte = await av(`(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.family.includes('Leipzig')).map((f) => f.status); })()`);
  confere(fonte.length === 1 && fonte[0] === "loaded", `a fonte Leipzig do app foi carregada: ${JSON.stringify(fonte)}`);

  // Cor pelo tema: cada tema dá a cor do texto aos traços e ao preenchimento (o SVG vem com color="black" no arquivo).
  const corDoTema = (tema, estilo = "normal") => av(`(() => {
    const r = document.documentElement;
    ${tema === null ? "delete r.dataset.tema;" : `r.dataset.tema = '${tema}';`}
    ${estilo === "normal" ? "delete r.dataset.estilo;" : `r.dataset.estilo = '${estilo}';`}
    const svg = document.querySelector('#painel-partitura .folha svg');
    const alvo = getComputedStyle(document.querySelector('#painel-partitura .folha')).color; // = var(--texto) do tema
    const traco = getComputedStyle(svg.querySelector('path')).stroke;
    const preench = getComputedStyle(svg.querySelector('rect')).fill;
    const texto = getComputedStyle(svg.querySelector('text')).fill;
    const fundo = getComputedStyle(document.querySelector('#painel-partitura .rolagem')).backgroundColor;
    delete r.dataset.tema; delete r.dataset.estilo;
    return { alvo, traco, preench, texto, fundo };
  })()`);
  for (const [tema, esperado] of [["claro", null], ["escuro", null], ["alto-contraste", "rgb(255, 255, 0)"]]) {
    const c = await corDoTema(tema);
    confere(
      c.traco === c.alvo && c.preench === c.alvo && c.texto === c.alvo && (esperado === null || c.alvo === esperado) && c.alvo !== c.fundo,
      `tema ${tema}: traço, preenchimento e texto da partitura têm a cor do texto do tema (${JSON.stringify(c)})`,
    );
  }
  const claro = await corDoTema("claro");
  const escuro = await corDoTema("escuro");
  confere(claro.alvo !== escuro.alvo && claro.fundo !== escuro.fundo, `claro e escuro dão cores diferentes à partitura: ${claro.alvo} no ${claro.fundo} / ${escuro.alvo} no ${escuro.fundo}`);

  // Zoom: 125% passa da largura da tela e rola de lado; o passo fica salvo; "restaurar" volta a 100%.
  const botoesZoom = await av(`[...document.querySelectorAll('#painel-partitura .controle-tamanho button')].map((b) => b.getAttribute('aria-label'))`);
  confere(botoesZoom.length === 3, `a barra de zoom tem 3 botões: ${JSON.stringify(botoesZoom)}`);
  const ordemTamanho = await av(`[...document.querySelectorAll('#painel-letra .controle-tamanho button, #painel-partitura .controle-tamanho button')].map((b) => b.closest('[role="tabpanel"]').id.replace('painel-', '') + ':' + b.dataset.acao)`);
  confere(JSON.stringify(ordemTamanho) === '["letra:mais","letra:padrao","letra:menos","partitura:mais","partitura:padrao","partitura:menos"]', `o controle de tamanho é "+ ⟲ −" (mais, restaurar, menos) na letra e na partitura: ${JSON.stringify(ordemTamanho)}`);
  await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=mais]').click(); 1");
  await dormir(200);
  const z1 = await av(`(() => {
    const r = document.querySelector('#painel-partitura .rolagem');
    return { rola: r.scrollWidth > r.clientWidth + 1, folha: document.querySelector('#painel-partitura .folha').getBoundingClientRect().width, regiao: r.clientWidth,
      salvo: localStorage.getItem('prefs.partitura'), dica: !!document.querySelector('#painel-partitura .dica'), pagina: document.documentElement.scrollWidth > window.innerWidth };
  })()`);
  confere(z1.rola && Math.abs(z1.folha / z1.regiao - 1.25) < 0.02, `125%: a folha fica ${(z1.folha / z1.regiao).toFixed(2)}x a região e rola de lado`);
  confere(z1.salvo === '{"escala":1.25}' && z1.dica && !z1.pagina, `o zoom fica salvo, aparece a dica de arrastar e só a região rola (a página não): ${JSON.stringify({ salvo: z1.salvo, dica: z1.dica, pagina: z1.pagina })}`);
  await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=padrao]').click(); 1");
  await dormir(200);
  const z0 = await av(`(() => { const r = document.querySelector('#painel-partitura .rolagem'); return { rola: r.scrollWidth > r.clientWidth + 1, salvo: localStorage.getItem('prefs.partitura') }; })()`);
  confere(!z0.rola && z0.salvo === '{"escala":1}', `restaurar volta a 100% sem rolar de lado: ${JSON.stringify(z0)}`);

  // Diminuir: o padrão (100%) não é o menor tamanho. "−" dá 80%: a folha fica mais estreita que a região, CENTRALIZADA, sem rolar de lado.
  await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=menos]').click(); 1");
  await dormir(200);
  const zm = await av(`(() => {
    const reg = document.querySelector('#painel-partitura .rolagem');
    const r = reg.getBoundingClientRect();
    const f = document.querySelector('#painel-partitura .folha').getBoundingClientRect();
    return { razao: f.width / r.width, esquerda: f.left - r.left, direita: r.right - f.right, rola: reg.scrollWidth > reg.clientWidth + 1,
      salvo: localStorage.getItem('prefs.partitura'), dica: !!document.querySelector('#painel-partitura .dica') };
  })()`);
  confere(Math.abs(zm.razao - 0.8) < 0.02 && !zm.rola && zm.salvo === '{"escala":0.8}' && !zm.dica, `"−" diminui para 80% (a folha é ${(zm.razao * 100).toFixed(0)}% da região), sem rolar de lado e sem a dica de arrastar: ${JSON.stringify({ salvo: zm.salvo, rola: zm.rola })}`);
  confere(zm.esquerda > 5 && Math.abs(zm.esquerda - zm.direita) < 2, `a partitura menor fica centralizada (sobra ${zm.esquerda.toFixed(0)} px de cada lado)`);
  // chega ao menor (50%) e o "−" desliga; depois volta ao padrão para não afetar o resto
  for (let i = 0; i < 4; i++) await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=menos]').click(); 1");
  await dormir(200);
  const min = await av(`({ salvo: localStorage.getItem('prefs.partitura'), menosDesligado: document.querySelector('#painel-partitura .controle-tamanho [data-acao=menos]').disabled })`);
  confere(min.salvo === '{"escala":0.5}' && min.menosDesligado, `o menor tamanho é 50% e o "−" desliga: ${JSON.stringify(min)}`);
  await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=padrao]').click(); 1");
  await dormir(200);

  // Versões: em pé (412 px) é o desenho de retrato; deitado (915 px) o de paisagem, e a coluna deixa de ser limitada a 40rem (640 px).
  const estadoVersao = () => av(`(() => ({
    variante: document.querySelector('#painel-partitura .folha')?.dataset.variante ?? null,
    largo: !!document.querySelector('#painel-partitura .folha svg [data-largo]'),
    leituras: JSON.stringify(window.__leituras ?? []),
    colunaPx: Math.round(document.querySelector('main').getBoundingClientRect().width),
    folhaPx: Math.round(document.querySelector('#painel-partitura .folha').getBoundingClientRect().width),
  }))()`);
  const v0 = await estadoVersao();
  confere(v0.variante === "retrato" && !v0.largo && v0.leituras === "[false]", `em pé: versão de retrato, uma leitura pedindo o retrato: ${JSON.stringify(v0)}`);
  confere(v0.colunaPx <= 412, `em pé a coluna cabe na tela: ${v0.colunaPx} px`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 915, height: 412, deviceScaleFactor: 1, mobile: true });
  await dormir(900);
  const v1 = await estadoVersao();
  confere(v1.variante === "paisagem" && v1.largo && v1.leituras === "[false,true]", `deitado: a versão de paisagem entra e é lida uma vez: ${JSON.stringify(v1)}`);
  confere(v1.folhaPx > 640, `deitado, a partitura passa dos 40rem de antes (coluna ${v1.colunaPx} px, folha ${v1.folhaPx} px)`);
  // a coluna só é larga na aba Partitura: na Letra o limite de 40rem continua
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(400);
  const colLetra = await av("Math.round(document.querySelector('main').getBoundingClientRect().width)");
  confere(colLetra <= 640, `na aba Letra a coluna continua limitada a 40rem: ${colLetra} px`);
  await av("document.getElementById('aba-partitura').click(); 1");
  await dormir(400);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(900);
  const v2 = await estadoVersao();
  confere(v2.variante === "retrato" && !v2.largo && v2.leituras === "[false,true]", `de volta em pé: o retrato volta SEM ler de novo: ${JSON.stringify(v2)}`);

  // Karaokê da partitura (I-12, fase B): o compasso que toca fica destacado (um retângulo atrás dele). O hino 999 tem 3 compassos na vez (de 0 a 10
  // batidas: 0-4, 4-8, 8-10), a 120 bpm (2 batidas por segundo), e a vez 2 começa na batida 14 (7 s). Pausado, o slider leva a música a um ponto conhecido.
  const destaque = () => av(`(() => {
    const medidas = [...document.querySelectorAll('#painel-partitura g.measure')];
    const barra = document.querySelector('#painel-partitura line.barra-compasso');
    const m = medidas.find((g) => g.querySelector('line.barra-compasso'));
    const bb = barra?.getBoundingClientRect(), mc = m?.getBoundingClientRect();
    return { indice: medidas.findIndex((g) => g.querySelector('line.barra-compasso')), retangulos: document.querySelectorAll('line.barra-compasso').length, medidas: medidas.length,
      semFundo: document.querySelectorAll('#painel-partitura rect.destaque-compasso').length === 0,
      cobre: !!bb && !!mc && bb.left <= mc.left + 0.5 && bb.left >= mc.left - 8 && bb.top <= mc.top + 0.5 && bb.bottom >= mc.bottom - 0.5,
      atras: !!barra && barra === m?.firstElementChild };
  })()`);
  // Passos anteriores pararam a música (e um deles desligou o karaokê): começa de novo, como a pessoa faria, e vai para a aba Partitura.
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(300);
  confere(await av(`(() => { const b = document.querySelector('#painel-ouvir button.tocar'); if (!b) return false; b.click(); return true; })()`), 'botão "tocar o hino todo" clicado, para o karaokê da partitura');
  await dormir(700);
  await av("document.getElementById('aba-partitura').click(); 1");
  await dormir(600);
  const antesDoBotao = await av(`document.querySelector('.chave-karaoke')?.getAttribute('aria-pressed') ?? null`);
  if (antesDoBotao === "false") {
    await av("document.querySelector('.chave-karaoke').click(); 1"); // o passo da letra deixou o karaokê desligado: liga
    await dormir(300);
  }
  if ((await lido()).tocando) {
    await av("document.querySelector('.mini .acao').click(); 1"); // pausa pelo miniplayer
    await dormir(500);
  }
  const kd = await av(`(() => { const b = document.querySelector('.chave-karaoke'); return { achou: !!b, ligado: b?.getAttribute('aria-pressed') ?? null }; })()`);
  confere(kd.achou && kd.ligado === "true", `o botão do karaokê aparece na aba Partitura (hino com compassos) e está ligado: ${JSON.stringify(kd)}`);
  const ponto = [[1, 0, "vez 1, batida 2"], [2.5, 1, "vez 1, batida 5"], [4.6, 2, "vez 1, batida 9,2"], [6, 2, "na pausa entre as partes o último continua aceso"], [8, 0, "vez 2, batida local 2: volta ao 1º compasso"], [9.5, 1, "vez 2, batida local 5"], [11, 2, "vez 2, batida local 8"]];
  for (const [s, esperado, quando] of ponto) {
    await buscar(".mini .busca-entrada", s);
    await dormir(500);
    const d = await destaque();
    confere(d.indice === esperado && d.retangulos === 1 && d.medidas === 3, `aos ${s} s (${quando}) o compasso ${esperado + 1} está destacado: ${JSON.stringify(d)}`);
  }
  const d1 = await destaque();
  confere(d1.cobre && d1.atras && d1.semFundo, `a barra dourada acompanha a altura do compasso na esquerda, fica ATRÁS das notas (primeiro filho do compasso) e não há retângulo de fundo: ${JSON.stringify(d1)}`);
  // Com o tempo das notas, o compasso é mostrado SÓ pela barra dourada à esquerda: nem fundo nem borda (o retângulo nem é criado).
  const dc = await av(`(() => ({ barras: document.querySelectorAll('#painel-partitura line.barra-compasso').length, retangulos: document.querySelectorAll('#painel-partitura rect.destaque-compasso').length }))()`);
  confere(dc.barras === 1 && dc.retangulos === 0, `com o tempo das notas há uma barra e nenhum retângulo no compasso: ${JSON.stringify(dc)}`);
  // Karaokê por nota (I-26): as notas que soam ganham um halo ATRÁS (primeiro filho da nota) e a nota não muda de cor. Todas as vozes que soam
  // acendem, a pausa também, e na pausa entre as partes nenhuma nota fica acesa (só o compasso).
  const halos = () => av(`(() => {
    const hs = [...document.querySelectorAll('#painel-partitura ellipse.destaque-nota')];
    return { ids: hs.map((h) => h.parentElement.id.replace('bm-p-', '')).sort(), atras: hs.every((h) => h === h.parentElement.firstElementChild),
      semFundoDoCompasso: document.querySelectorAll('#painel-partitura rect.destaque-compasso').length === 0,
      semCor: hs.every((h) => !h.parentElement.getAttribute('fill') && !h.parentElement.getAttribute('style')) };
  })()`);
  // Os instantes caem no MEIO de cada nota: o slider tem ~1 batida de antecedência em relação ao que o compasso lê (conferido: o mesmo vale para o destaque do compasso).
  const porNota = [[0.25, ["m0n0"], "1ª nota do compasso 1"], [1, ["m0n1"], "2ª nota do compasso 1"], [2, ["m1n0", "m1n1"], "as duas vozes do compasso 2"], [3, ["m1n0"], "só a voz longa do compasso 2"], [4, ["m2p0"], "a pausa acende"], [6, [], "na pausa entre as partes nenhuma nota acesa"], [8, ["m0n1"], "vez 2: a 2ª nota do compasso 1, de novo"]];
  for (const [s, esperado, quando] of porNota) {
    await buscar(".mini .busca-entrada", s);
    await dormir(500);
    const h = await halos();
    confere(JSON.stringify(h.ids) === JSON.stringify(esperado) && h.atras && h.semFundoDoCompasso && h.semCor, `aos ${s} s (${quando}) acendem ${JSON.stringify(esperado)}: ${JSON.stringify(h)}`);
  }
  // Ligadura: enquanto a 1ª nota do compasso 1 soa (0 a 2 batidas), a luz corre pela curva (a cópia dourada, recortada) e cresce; quando a 2ª nota começa, a
  // curva sai e só o halo da 2ª fica.
  const curva = () => av(`(() => {
    const c = document.querySelector('#painel-partitura path.destaque-ligadura');
    const r = c ? document.querySelector('#painel-partitura clipPath rect') : null;
    const f = document.querySelector('#painel-partitura path.faixa-ligadura');
    const pt = document.querySelector('#painel-partitura circle.ponto-ligadura');
    return { faixaAtras: !!f && !!f.nextElementSibling && f.nextElementSibling.tagName.toLowerCase() === 'path' && !f.nextElementSibling.getAttribute('class'),
      pontoX: pt ? Number(pt.getAttribute('cx')) : -1, tem: !!c, largura: r ? Number(r.getAttribute('width')) : -1, noRecorte: !!c && c.getAttribute('clip-path').startsWith('url(#recorte-ligadura-') };
  })()`);
  // A ligadura de EXPRESSÃO (g.slur, a curva inclinada entre notas de alturas diferentes) anima como a de prolongamento: também ganha a luz e o ponto, e o ponto SOBE junto da curva.
  const expressao = () => av(`(() => {
    const cs = [...document.querySelectorAll('#painel-partitura path.destaque-ligadura')];
    const rs = [...document.querySelectorAll('#painel-partitura clipPath rect')];
    const ps = [...document.querySelectorAll('#painel-partitura circle.ponto-ligadura')];
    return { curvas: cs.length, larguraDaSegunda: rs[1] ? Number(rs[1].getAttribute('width')) : -1, pontoDaSegunda: ps[1] ? [Number(ps[1].getAttribute('cx')), Number(ps[1].getAttribute('cy'))] : null };
  })()`);
  const sobre = [];
  // Tocando do começo, a luz corre: a largura do recorte da curva cresce de um quadro para o outro enquanto a 1ª nota soa.
  await buscar(".mini .busca-entrada", 0);
  await dormir(300);
  await av("document.querySelector('.mini .acao').click(); 1"); // toca
  const larguras = [];
  const pontos = [];
  let faixasAtras = true;
  for (let i = 0; i < 25; i++) {
    const c = await curva();
    sobre.push(await expressao());
    if (c.tem) {
      larguras.push(c.largura);
      pontos.push(c.pontoX);
      faixasAtras = faixasAtras && c.faixaAtras;
    }
    await dormir(30);
  }
  await av("document.querySelector('.mini .acao').click(); 1"); // pausa
  const cresce = larguras.length >= 3 && larguras.every((w, i) => i === 0 || w >= larguras[i - 1]) && larguras[larguras.length - 1] > larguras[0];
  confere(cresce, `a luz corre pela ligadura enquanto a 1ª nota soa (larguras do recorte): ${JSON.stringify(larguras)}`);
  confere(faixasAtras, "a faixa larga da ligadura fica ATRÁS da curva (logo antes dela)");
  const comExpressao = sobre.filter((x) => x.curvas === 2 && x.pontoDaSegunda);
  const largurasExp = comExpressao.map((x) => x.larguraDaSegunda);
  confere(comExpressao.length >= 3 && largurasExp.every((w, i) => i === 0 || w >= largurasExp[i - 1]) && largurasExp[largurasExp.length - 1] > largurasExp[0], `a ligadura de expressão (g.slur) anima junto da de prolongamento: a luz dela cresce (larguras): ${JSON.stringify(largurasExp)}`);
  const ys = comExpressao.map((x) => x.pontoDaSegunda[1]);
  confere(ys.length >= 3 && ys[ys.length - 1] < ys[0] - 3, `o ponto da ligadura de expressão sobe junto da curva inclinada (y de ${ys[0]?.toFixed(1)} a ${ys[ys.length - 1]?.toFixed(1)})`);
  confere(pontos.length >= 3 && pontos.every((x, i) => i === 0 || x >= pontos[i - 1]) && pontos[pontos.length - 1] > pontos[0], `o ponto brilhante anda junto da luz, da esquerda para a direita: ${JSON.stringify(pontos.map((x) => Math.round(x)))}`);
  await buscar(".mini .busca-entrada", 1.6);
  await dormir(500);
  const depoisDaCurva = await curva();
  confere(!depoisDaCurva.tem, `quando a 2ª nota começa a curva sai: ${JSON.stringify(depoisDaCurva)}`);
  // Zoom com a curva da ligadura acesa (I-12 fase B / I-26): a folga do recorte e o raio do ponto são em unidades do desenho, então mudar a escala da tela os refaz
  // (folga na tela = 0,3 rem + 2 px em qualquer zoom), e a curva e a nota acesa continuam inteiras dentro da folha.
  const medidaDaCurva = () => av(`(() => {
    const c = document.querySelector('#painel-partitura path.destaque-ligadura');
    if (!c) return null;
    const o = c.parentNode.querySelector('path:not([class])');
    const r = document.querySelector('#painel-partitura clipPath rect');
    const pt = document.querySelector('#painel-partitura circle.ponto-ligadura');
    const escala = Math.abs(o.getScreenCTM().a);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const b = o.getBBox();
    const x = Number(r.getAttribute('x')), y = Number(r.getAttribute('y')), h = Number(r.getAttribute('height'));
    const folha = document.querySelector('#painel-partitura .folha svg').getBoundingClientRect();
    const cr = o.getBoundingClientRect();
    const hl = document.querySelector('#painel-partitura ellipse.destaque-nota');
    const hr = hl ? hl.getBoundingClientRect() : null;
    return { escala, folgaNaTela: (b.x - x) * escala, esperada: rem * 0.3 + 2, raioNaTela: Number(pt.getAttribute('r')) * escala, raioEsperado: rem * 0.35,
      cobreY: y <= b.y && y + h >= b.y + b.height,
      curvaNaFolha: cr.left >= folha.left - 1 && cr.right <= folha.right + 1 && cr.top >= folha.top - 1 && cr.bottom <= folha.bottom + 1, haloNaFolha: !!hr && hr.width > 0 && hr.left >= folha.left - 1 && hr.right <= folha.right + 1 && hr.top >= folha.top - 1 && hr.bottom <= folha.bottom + 1 };
  })()`);
  const clicarZoom = async (acao) => { await av(`document.querySelector('#painel-partitura .controle-tamanho [data-acao=${acao}]').click(); 1`); await dormir(500); };
  await clicarZoom("padrao");
  await buscar(".mini .busca-entrada", 0);
  await dormir(300);
  await av("document.querySelector('.mini .acao').click(); 1"); // toca até a luz entrar na curva e pausa com ela acesa
  for (let i = 0; i < 40 && !((await curva()).largura > 0); i++) await dormir(30);
  await av("document.querySelector('.mini .acao').click(); 1"); // pausa
  await dormir(300);
  confere((await curva()).tem, "zoom com a ligadura acesa: a curva fica acesa na pausa, pronta para o zoom");
  const zoomsCurva = [];
  for (const acao of ["padrao", "mais", "mais", "menos", "menos", "menos", "menos", "padrao"]) {
    if (acao !== "padrao" || zoomsCurva.length) await clicarZoom(acao);
    zoomsCurva.push({ acao, ...(await medidaDaCurva()) });
  }
  const todasMedidas = zoomsCurva.every((z) => z.escala > 0 && Math.abs(z.folgaNaTela - z.esperada) < 0.5 && Math.abs(z.raioNaTela - z.raioEsperado) < 0.5);
  confere(todasMedidas, `zoom com a ligadura acesa: a folga e o raio do ponto são refeitos e valem o mesmo na tela em todo zoom: ${JSON.stringify(zoomsCurva.map((z) => [z.acao, +z.escala.toFixed(2), +z.folgaNaTela.toFixed(2), +z.raioNaTela.toFixed(2)]))}`);
  const escalas = new Set(zoomsCurva.map((z) => z.escala.toFixed(2)));
  confere(escalas.size >= 4, `zoom com a ligadura acesa: o zoom mudou de fato a escala do desenho (${[...escalas].join(", ")})`);
  confere(zoomsCurva.every((z) => z.cobreY && z.curvaNaFolha && z.haloNaFolha), `zoom com a ligadura acesa: o recorte cobre a curva na vertical e a curva e o halo da nota ficam dentro da folha: ${JSON.stringify(zoomsCurva.map((z) => [z.cobreY, z.curvaNaFolha, z.haloNaFolha]))}`);
  const aindaAcesa = await halos();
  confere(aindaAcesa.ids.length >= 1 && aindaAcesa.ids.includes("m0n0"), `zoom com a ligadura acesa: a nota acesa continua a mesma depois de mexer no zoom: ${JSON.stringify(aindaAcesa.ids)}`);
  // pausado, o halo não anda
  await buscar(".mini .busca-entrada", 2);
  await dormir(500);
  const h1 = await halos();
  await dormir(1200);
  confere(JSON.stringify((await halos()).ids) === JSON.stringify(h1.ids) && h1.ids.length === 2, `pausado, os halos congelam: ${JSON.stringify(h1.ids)}`);
  // pausado, o destaque não anda
  await buscar(".mini .busca-entrada", 2.5);
  await dormir(500);
  const antes = (await destaque()).indice;
  await dormir(1500);
  confere((await destaque()).indice === antes && antes === 1, `na pausa o destaque congela (compasso ${antes + 1})`);
  // tocando, o destaque anda sozinho: de 1 s (compasso 1) até passar de 4 s (compasso 2) em ~3,3 s
  await buscar(".mini .busca-entrada", 1);
  await dormir(400);
  await av("document.querySelector('.mini .acao').click(); 1"); // continua
  const vistos = [];
  for (let i = 0; i < 9; i++) {
    await dormir(400);
    vistos.push((await destaque()).indice);
  }
  await av("document.querySelector('.mini .acao').click(); 1"); // pausa de novo
  await dormir(400);
  const sobe = vistos.every((v, k) => k === 0 || v >= vistos[k - 1]);
  confere(sobe && vistos.includes(0) && vistos.includes(1) && vistos[vistos.length - 1] >= 1, `tocando, o destaque avança sozinho e só para a frente: ${JSON.stringify(vistos)}`);
  // o liga/desliga é o do karaokê: desligado, o destaque some; ligado, volta
  await av("document.querySelector('.chave-karaoke').click(); 1");
  await dormir(300);
  const off = await av(`({ ligado: document.querySelector('.chave-karaoke').getAttribute('aria-pressed'), retangulos: document.querySelectorAll('line.barra-compasso').length })`);
  confere(off.ligado === "false" && off.retangulos === 0, `com o karaokê desligado não há destaque: ${JSON.stringify(off)}`);
  confere((await av("document.querySelectorAll('ellipse.destaque-nota').length")) === 0, "com o karaokê desligado também não há halo de nota");
  confere((await av("document.querySelectorAll('line.barra-compasso').length")) === 0, "com o karaokê desligado também não há barra de compasso");
  await av("document.querySelector('.chave-karaoke').click(); 1");
  await dormir(300);
  const on = await destaque();
  confere(on.retangulos === 1 && on.indice >= 0, `ligando de novo o destaque volta: ${JSON.stringify(on)}`);
  // fora da aba Partitura não gasta nada e não deixa destaque
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(300);
  confere((await av("document.querySelectorAll('line.barra-compasso, rect.destaque-compasso').length")) === 0, "fora da aba Partitura o destaque some");
  confere((await av("document.querySelectorAll('ellipse.destaque-nota').length")) === 0, "fora da aba Partitura o halo das notas some");
  await av("document.getElementById('aba-partitura').click(); 1");
  await dormir(400);
  confere((await destaque()).retangulos === 1, "voltando à aba Partitura o destaque volta");

  const abrirHino = async (numero) => {
    await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/hino/${numero}` });
    for (let fim = Date.now() + 20000; Date.now() < fim; ) {
      await dormir(250);
      if (await av(`!!document.querySelector('#painel-letra .estrofe p')`)) return true;
    }
    return false;
  };

  // Hino sem partitura num pacote que tem partituras: não há aba Partitura (e, sem áudio, nenhuma barra de abas).
  confere(await abrirHino(998), "hino 998 carregado (a letra apareceu)");
  const h998 = await av(`({ abas: [...document.querySelectorAll('[role="tab"]')].map((t) => t.id), painel: !!document.getElementById('painel-partitura'), barra: !!document.querySelector('[role="tablist"]') })`);
  confere(!h998.painel && h998.abas.length === 0 && !h998.barra, `hino sem partitura, num pacote com partituras: sem aba Partitura: ${JSON.stringify(h998)}`);

  // Aba Partitura: os botões de instrumento (só os tons em que este hino tem partitura) e o "+" que leva a Ajustes.
  confere(await abrirHino(999), "hino 999 carregado para os botões de instrumento");
  await av(`document.getElementById('aba-partitura').click(); 1`);
  await dormir(400);
  const tonsBarra = await av(`(() => { const g = document.querySelector('#painel-partitura .tons-partitura'); return { achou: !!g, botoes: [...(g?.querySelectorAll('button') ?? [])].map((b) => b.textContent.trim() + ':' + b.getAttribute('aria-pressed')), mais: g?.querySelector('a')?.getAttribute('href') ?? null }; })()`);
  confere(tonsBarra.achou && tonsBarra.botoes.length === 1 && /:true$/.test(tonsBarra.botoes[0]) && tonsBarra.mais === "/ajustes?abrir=partituras", `aba Partitura: o botão do instrumento instalado (marcado) e o "+" para Ajustes: ${JSON.stringify(tonsBarra)}`);

  // UX-005: trocar de aba no hino guarda a rolagem de cada uma e a restaura ao voltar (a página é uma só: a rolagem é da janela).
  confere(await abrirHino(999), "hino 999 carregado para o teste da rolagem por aba");
  // Um calço alto dentro do <main>: a página precisa ser comprida para rolar nas duas abas (a letra do hino de teste é curta).
  await av(`(() => { const calco = document.createElement('div'); calco.style.height = '3000px'; document.querySelector('main').appendChild(calco); document.getElementById('aba-letra').click(); return 1; })()`);
  await dormir(300);
  await av(`window.scrollTo({ top: 420, behavior: 'instant' }); 1`);
  await dormir(200);
  await av(`document.getElementById('aba-partitura').click(); 1`);
  await dormir(300);
  const rolagemAoEntrar = await av(`window.scrollY`);
  await av(`window.scrollTo({ top: 150, behavior: 'instant' }); 1`);
  await dormir(200);
  await av(`document.getElementById('aba-letra').click(); 1`);
  await dormir(300);
  const letraVolta = await av(`window.scrollY`);
  await av(`document.getElementById('aba-partitura').click(); 1`);
  await dormir(300);
  const partituraVolta = await av(`window.scrollY`);
  confere(rolagemAoEntrar <= 2 && Math.abs(letraVolta - 420) <= 2 && Math.abs(partituraVolta - 150) <= 2, `hino: cada aba guarda a própria rolagem (a que entra começa no topo, e ao voltar a anterior é restaurada): ${JSON.stringify({ rolagemAoEntrar, letraVolta, partituraVolta })}`);

  // UX-002 e UX-001 a 320 px: o cabeçalho do hino não estoura (a ação fica sempre à direita, na linha do título, que usa o que sobra e é cortado com reticências; o apoio é de uma linha) e as quatro abas da tela inicial cabem.
  await enviar("Emulation.setDeviceMetricsOverride", { width: 320, height: 915, deviceScaleFactor: 1, mobile: true });
  confere(await abrirHino(999), "hino 999 carregado a 320 px");
  await av(`document.getElementById('aba-letra').click(); 1`);
  await dormir(500);
  const cab320 = await av(`(() => {
    const h = document.querySelector('header.barra'); const h1 = h.querySelector('h1'); const acao = h.querySelector('.acao'); const textos = h.querySelector('.textos'); const p = h.querySelector('.textos p');
    return { semRolagemLateral: document.documentElement.scrollWidth <= window.innerWidth, h1Largura: Math.round(h1.getBoundingClientRect().width),
      acaoNaLinha: !!acao && acao.getBoundingClientRect().top < textos.getBoundingClientRect().bottom - 1, acaoDentro: !!acao && acao.getBoundingClientRect().right <= window.innerWidth + 1,
      apoioUmaLinha: !p || p.getBoundingClientRect().height <= parseFloat(getComputedStyle(p).fontSize) * 1.6 };
  })()`);
  confere(cab320.semRolagemLateral && cab320.acaoDentro && cab320.acaoNaLinha && cab320.h1Largura >= 60 && cab320.apoioUmaLinha, `a 320 px o cabeçalho do hino não estoura nem espreme o título, e o apoio fica numa linha: ${JSON.stringify(cab320)}`);
  // Título MUITO longo (como os de alguns hinos): os ícones da direita ficam na linha do título, sem descer, e o título fica numa linha só, cortado com reticências (a coluna dos ícones é reservada primeiro).
  const cabLongo = await av(`(() => {
    const h = document.querySelector('header.barra'); const h1 = h.querySelector('h1'); const acao = h.querySelector('.acao');
    h1.textContent = '999 · ' + 'Título muito comprido de hino para provar o corte com reticências '.repeat(4);
    const a = acao.getBoundingClientRect(); const t = h1.getBoundingClientRect();
    return { acaoNaLinhaDoTitulo: a.top < t.bottom - 1 && a.bottom > t.top + 1, acaoADireita: a.left >= t.right - 1, acaoDentro: a.right <= window.innerWidth + 1,
      cortado: h1.scrollWidth > h1.clientWidth + 1, reticencias: getComputedStyle(h1).textOverflow === 'ellipsis', umaLinha: h1.getBoundingClientRect().height < parseFloat(getComputedStyle(h1).lineHeight) * 1.5, alturaDoCabecalho: Math.round(h.getBoundingClientRect().height), semRolagemLateral: document.documentElement.scrollWidth <= window.innerWidth };
  })()`);
  confere(cabLongo.acaoNaLinhaDoTitulo && cabLongo.acaoADireita && cabLongo.acaoDentro && cabLongo.cortado && cabLongo.reticencias && cabLongo.umaLinha && cabLongo.alturaDoCabecalho <= 100 && cabLongo.semRolagemLateral, `a 320 px, com um título muito longo, os ícones ficam à direita na linha do título e o título fica numa linha só, cortado com reticências: ${JSON.stringify(cabLongo)}`);
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`document.querySelectorAll('[role="tablist"] [role="tab"]').length === 4`)); ) await dormir(250);
  await dormir(400);
  const abas320 = await av(`(() => {
    const bs = [...document.querySelectorAll('[role="tablist"] [role="tab"]')];
    const umaLinha = (b) => { const r = document.createRange(); r.selectNodeContents(b); return r.getClientRects().length === 1; };
    return { n: bs.length, cabem: bs.every((b) => b.scrollWidth <= b.clientWidth + 1), umaLinha: bs.every(umaLinha), semRolagemLateral: document.documentElement.scrollWidth <= window.innerWidth, rotulos: bs.map((b) => b.textContent.trim()) };
  })()`);
  confere(abas320.n === 4 && abas320.cabem && abas320.umaLinha && abas320.semRolagemLateral, `a 320 px as quatro abas da tela inicial cabem, cada rótulo numa linha: ${JSON.stringify(abas320)}`);

  // ---- Rolagem lateral a 320 px (a menor largura aceita): a página não rola para o lado nas telas principais, e a grade das 12 tonalidades do afinador (I-61) cabe, com alvos de 44 px e rótulos inteiros.
  const medirLargura = `(() => { const W = window.innerWidth; return { excesso: document.documentElement.scrollWidth - W, fora: [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > W + 0.5 && !e.closest('[hidden]'); }).slice(0, 5).map((e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).join('.') : '')) }; })()`;
  for (const aba of ["afinador", "gravador", "metronomo", "hinos"]) {
    await av(`document.getElementById('aba-${aba}').click(); document.querySelectorAll('#painel-${aba} details').forEach((d) => { d.open = true; }); 1`);
    await dormir(400);
    const larg = await av(medirLargura);
    confere(larg.excesso <= 0 && larg.fora.length === 0, `a 320 px a aba ${aba} não rola para o lado (todos os cartões abertos): ${JSON.stringify(larg)}`);
    if (aba === "afinador") {
      const grade = await av(`(() => { const f = document.querySelector('#painel-afinador fieldset.instrumentos'); const bs = [...f.querySelectorAll('.tonalidades label')].map((l) => l.querySelector('span')); const area = f.getBoundingClientRect();
        return { n: bs.length, radios: f.querySelectorAll('input[type="radio"]').length, alturaMin: Math.round(Math.min(...bs.map((b) => b.getBoundingClientRect().height))), larguraMin: Math.round(Math.min(...bs.map((b) => b.getBoundingClientRect().width))),
          cortado: bs.some((b) => b.scrollWidth > b.clientWidth + 1), dentro: bs.every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; }), colunas: new Set(bs.map((b) => Math.round(b.getBoundingClientRect().left))).size, rotulos: bs.map((b) => b.textContent.trim()).join() }; })()`);
      confere(grade.n === 12 && grade.radios === 12 && grade.alturaMin >= 44 && grade.larguraMin >= 44 && !grade.cortado && grade.dentro && grade.colunas === 3, `a 320 px as 12 tonalidades do afinador cabem em 3 colunas, com alvos de 44 px e nada cortado: ${JSON.stringify(grade)}`);
    }
  }
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });

  // ---- I-67: "Só a minha voz" é UMA linha, sem rótulo visível e sem cartão do acordeão: [ Destacar | Desligado | Omitir ] e [ S › ]. O botão da direita abre uma modal (<dialog>) com as vozes como
  // botões de rádio: tocar numa aplica e fecha; sem voz, Destacar e Omitir abrem a mesma modal; a modal não pausa o som. Conferido a 320, 360, 412 e 800 px, em pt, en e es. ----
  await av("sessionStorage.removeItem('e2e-rolagem'); localStorage.removeItem('prefs.cartoes'); localStorage.removeItem('prefs.solo-por-hino'); localStorage.setItem('idioma', 'pt'); 1");
  await enviar("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  confere(await abrirHino(999), "hino 999 carregado para a linha Só a minha voz");
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(400);
  const LINHA = '#painel-ouvir fieldset.modo';
  const estadoSolo = () => av(`(() => {
    const g = document.querySelector('${LINHA}'); const linha = g.parentElement; const gr = g.getBoundingClientRect();
    const radios = [...g.querySelectorAll('input[type=radio]')]; const b = linha.querySelector('button.escolher'); const br = b.getBoundingClientRect();
    const alvos = [...g.querySelectorAll('label'), b].map((e) => e.getBoundingClientRect()); const dlg = document.querySelector('dialog.solo-modal');
    const regiao = document.querySelector('p.so-leitor[role=status][data-solo-status]');
    return {
      nome: g.getAttribute('aria-label'), radios: radios.map((r) => r.parentElement.textContent.trim()), marcado: radios.find((r) => r.checked)?.value,
      botao: b.textContent.trim(), botaoNome: b.getAttribute('aria-label'), realcado: b.classList.contains('primario'), noCartao: !!document.querySelector('#painel-ouvir details.cartao:has(fieldset.modo)'),
      rotuloVisivel: /Só a minha voz|Just my voice|Solo mi voz/.test(linha.innerText), h2: !!linha.querySelector('h2'),
      mesmaLinha: Math.abs(gr.top - br.top) < 2 && Math.abs(gr.bottom - br.bottom) < 2, semSobreposicao: gr.right <= br.left + 1,
      dentro: gr.left >= 0 && br.right <= window.innerWidth + 1, alvoMin: Math.round(Math.min(...alvos.map((a) => a.height))), larguraBotao: Math.round(br.width),
      semRolagemLateral: document.documentElement.scrollWidth <= window.innerWidth,
      rotulosUmaLinha: [...g.querySelectorAll('label')].every((l) => { const t = l.querySelector('span'); const r = document.createRange(); r.selectNodeContents(t); return r.getClientRects().length === 1 && t.scrollWidth <= t.clientWidth + 1; }),
      regiao: regiao?.textContent.trim() ?? null, regioesStatus: document.querySelectorAll('[role=status][data-solo-status]').length,
      modal: dlg ? { soloAberta: dlg.open, titulo: dlg.querySelector('h2')?.textContent, ajuda: dlg.querySelector('p.ajuda')?.textContent, vozes: [...dlg.querySelectorAll('input[type=radio]')].map((r) => r.parentElement.textContent.trim()), marcada: [...dlg.querySelectorAll('input[type=radio]')].findIndex((r) => r.checked), fechar: dlg.querySelector('button.fechar')?.textContent, dentro: dlg.getBoundingClientRect().left >= 0 && dlg.getBoundingClientRect().right <= window.innerWidth + 1 } : null,
      salvo: localStorage.getItem('prefs.solo-por-hino'),
    };
  })()`);
  const clicarOpcao = async (valor) => { await av(`document.querySelector('${LINHA} input[value="${valor}"]').click(); 1`); await dormir(250); };
  const clicarVozNaModal = async (i) => { await av(`document.querySelectorAll('dialog.solo-modal input[type=radio]')[${i}].dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); 1`); await dormir(250); };
  const tecla = async (key, code, vk) => { for (const type of ["rawKeyDown", "keyUp"]) await enviar("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); await dormir(150); };
  const solo412 = await estadoSolo();
  confere(solo412.nome === 'Só a minha voz' && solo412.radios.join() === 'Destacar,Desligado,Omitir' && solo412.marcado === 'desligado' && !solo412.rotuloVisivel && !solo412.h2 && !solo412.noCartao
    && solo412.botao.replace(/\s/g, '') === '›' && solo412.realcado && solo412.mesmaLinha && solo412.semSobreposicao && solo412.dentro && solo412.alvoMin >= 44 && solo412.larguraBotao >= 44 && solo412.semRolagemLateral && solo412.rotulosUmaLinha && solo412.modal === null && solo412.regioesStatus === 1,
    `Só a minha voz (412 px): uma linha só, sem rótulo visível nem cartão, o grupo com nome acessível, Desligado marcado e o botão da voz só com a seta, realçado: ${JSON.stringify(solo412)}`);
  // Sem voz escolhida, Destacar abre a modal (em vez de não fazer nada); ela não aparece por si só em Desligado.
  await clicarOpcao('frente');
  const pedeVoz = await estadoSolo();
  confere(pedeVoz.marcado === 'frente' && pedeVoz.modal?.soloAberta && pedeVoz.modal.titulo === 'Só a minha voz' && /mais alta/.test(pedeVoz.modal.ajuda ?? '') && pedeVoz.modal.vozes.join() === 'Soprano,Contralto,Tenor,Baixo' && pedeVoz.modal.marcada === -1 && pedeVoz.modal.fechar === 'Fechar' && pedeVoz.modal.dentro,
    `Só a minha voz: Destacar sem voz abre a modal com título, ajuda, as quatro vozes (nenhuma marcada) e Fechar: ${JSON.stringify(pedeVoz)}`);
  // Tocar numa voz aplica e fecha, e o botão da voz passa a mostrar a inicial, sem realce.
  await clicarVozNaModal(2);
  const comTenor = await estadoSolo();
  confere(comTenor.modal === null && comTenor.marcado === 'frente' && comTenor.botao.replace(/\s/g, '') === 'T›' && !comTenor.realcado && /Tenor à frente/.test(comTenor.regiao ?? '') && JSON.parse(comTenor.salvo ?? '[]').length === 1,
    `Só a minha voz: tocar em Tenor na modal aplica, fecha e o botão mostra T›: ${JSON.stringify(comTenor)}`);
  await clicarOpcao('sem');
  const omitindo = await estadoSolo();
  confere(omitindo.modal === null && omitindo.marcado === 'sem' && /Sem Tenor/.test(omitindo.regiao ?? ''), `Só a minha voz: trocar para Omitir com uma voz escolhida vale na hora, sem modal: ${JSON.stringify(omitindo)}`);
  // Desligado lembra a voz: o botão segue com o T, e Destacar volta a ela sem abrir a modal.
  await clicarOpcao('desligado');
  const soloDesligou = await estadoSolo();
  confere(soloDesligou.marcado === 'desligado' && soloDesligou.botao.replace(/\s/g, '') === 'T›' && /Todas as vozes/.test(soloDesligou.regiao ?? '') && JSON.parse(soloDesligou.salvo ?? '[]')[0]?.a === false, `Só a minha voz: "Desligado" volta a todas as vozes e lembra a voz (T): ${JSON.stringify(soloDesligou)}`);
  // Fechar o app e abrir de novo (a página nova zera tudo o que está só na memória): "Desligado" segue lembrando a voz, e Destacar volta a ela sem modal.
  confere(await abrirHino(999), "hino 999 recarregado (Desligado, com a voz lembrada)");
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(400);
  const soloReaberto = await estadoSolo();
  confere(soloReaberto.marcado === 'desligado' && soloReaberto.botao.replace(/\s/g, '') === 'T›' && !soloReaberto.realcado && soloReaberto.modal === null && /Todas as vozes/.test(soloReaberto.regiao ?? ''),
    `Só a minha voz: depois de recarregar, Desligado segue marcado e o botão mostra a voz lembrada (T›): ${JSON.stringify(soloReaberto)}`);
  await clicarOpcao('frente');
  const soloReaberto2 = await estadoSolo();
  confere(soloReaberto2.modal === null && soloReaberto2.marcado === 'frente' && /Tenor à frente/.test(soloReaberto2.regiao ?? ''), `Só a minha voz: depois de recarregar, Destacar volta ao Tenor sem abrir a modal: ${JSON.stringify(soloReaberto2)}`);
  // E o atalho LIGADO também sobrevive a recarregar (a voz, o modo e o som).
  confere(await abrirHino(999), "hino 999 recarregado (Destacar ligado)");
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(400);
  const soloReaberto3 = await estadoSolo();
  confere(soloReaberto3.marcado === 'frente' && soloReaberto3.botao.replace(/\s/g, '') === 'T›' && /Tenor à frente/.test(soloReaberto3.regiao ?? ''), `Só a minha voz: depois de recarregar, Destacar ligado continua com o Tenor: ${JSON.stringify(soloReaberto3)}`);
  await clicarOpcao('frente');
  const soloVoltou = await estadoSolo();
  confere(soloVoltou.modal === null && soloVoltou.marcado === 'frente' && /Tenor à frente/.test(soloVoltou.regiao ?? ''), `Só a minha voz: soloDepois de Desligado, Destacar volta ao Tenor sem abrir a modal: ${JSON.stringify(soloVoltou)}`);
  // A modal pelo botão: abre com a voz atual marcada; Esc fecha e o foco volta ao botão; "Fechar" também; nada muda.
  await av(`{ const b = document.querySelector('${LINHA}').parentElement.querySelector('button.escolher'); b.focus(); b.click(); } 1`);
  await dormir(250);
  const soloAberta = await estadoSolo();
  await tecla('Escape', 'Escape', 27);
  const aposEsc = await av(`({ soloAberta: !!document.querySelector('dialog.solo-modal'), foco: document.activeElement?.classList.contains('escolher') })`);
  confere(soloAberta.modal?.soloAberta && soloAberta.modal.marcada === 2 && !aposEsc.soloAberta && aposEsc.foco, `Só a minha voz: o botão abre a modal com o Tenor marcado; Esc fecha e o foco volta ao botão: ${JSON.stringify({ soloAberta: soloAberta.modal, aposEsc })}`);
  await av(`document.querySelector('${LINHA}').parentElement.querySelector('button.escolher').click(); 1`);
  await dormir(250);
  await av(`document.querySelector('dialog.solo-modal button.fechar').click(); 1`);
  await dormir(250);
  const soloAposFechar = await estadoSolo();
  confere(soloAposFechar.modal === null && soloAposFechar.marcado === 'frente' && soloAposFechar.botao.replace(/\s/g, '') === 'T›', `Só a minha voz: "Fechar" fecha a modal sem mudar nada: ${JSON.stringify(soloAposFechar)}`);
  // A modal não pausa o som: com o hino tocando, abrir, trocar de voz e fechar mantém "Pausar" no botão principal e a música andando.
  const nomeTocar = () => av(`(() => { const b = document.querySelector('#painel-ouvir .botao.tocar'); return b ? b.textContent.replace(/\\s+/g, ' ').trim() : null; })()`);
  await av("document.querySelector('#painel-ouvir .botao.tocar').click(); 1");
  await dormir(600);
  const antesDeAbrir = await nomeTocar();
  await av(`document.querySelector('${LINHA}').parentElement.querySelector('button.escolher').click(); 1`);
  await dormir(300);
  const soloDurante = await nomeTocar();
  await clicarVozNaModal(0);
  await dormir(300);
  const soloDepois = await nomeTocar();
  const aposSoprano = await estadoSolo();
  confere(/pausar|pause/i.test(antesDeAbrir ?? '') && /pausar|pause/i.test(soloDurante ?? '') && /pausar|pause/i.test(soloDepois ?? '') && aposSoprano.botao.replace(/\s/g, '') === 'S›' && /Soprano à frente/.test(aposSoprano.regiao ?? ''),
    `Só a minha voz: a modal não pausa o som (o botão principal segue em "Pausar" ao abrir, ao trocar para Soprano e ao fechar): ${JSON.stringify({ antesDeAbrir, soloDurante, soloDepois, aposSoprano })}`);
  await av("document.querySelector('#painel-ouvir .botao.tocar').click(); 1");
  await dormir(400);
  await clicarOpcao('desligado');
  // Larguras: a linha cabe numa linha só, sem rolar para o lado, a 320, 360, 412 e 800 px, nos três idiomas.
  for (const idioma of ['pt', 'en', 'es']) {
    await av(`localStorage.setItem('idioma', '${idioma}'); 1`);
    confere(await abrirHino(999), `hino 999 carregado em ${idioma} para a linha Só a minha voz`);
    await av("document.getElementById('aba-ouvir').click(); 1");
    for (const largura of [320, 360, 412, 800]) {
      await enviar("Emulation.setDeviceMetricsOverride", { width: largura, height: 915, deviceScaleFactor: 1, mobile: true });
      await dormir(300);
      const e = await estadoSolo();
      const rotulos = { pt: 'Destacar,Desligado,Omitir', en: 'Highlight,Off,Omit', es: 'Destacar,Desactivado,Omitir' }[idioma];
      confere(e.radios.join() === rotulos && !e.rotuloVisivel && e.mesmaLinha && e.semSobreposicao && e.dentro && e.alvoMin >= 44 && e.larguraBotao >= 44 && e.semRolagemLateral && e.rotulosUmaLinha,
        `Só a minha voz em ${idioma} a ${largura} px: os três botões e o botão da voz numa linha, rótulos numa linha só, alvos de 44 px, sem rolar para o lado: ${JSON.stringify(e)}`);
      if (largura === 320) {
        await av(`document.querySelector('${LINHA}').parentElement.querySelector('button.escolher').click(); 1`);
        await dormir(250);
        const m = await estadoSolo();
        confere(m.modal?.soloAberta && m.modal.dentro && m.modal.vozes.length === 4 && m.semRolagemLateral, `Só a minha voz em ${idioma} a 320 px: a modal cabe na tela, com as quatro vozes e sem rolar para o lado: ${JSON.stringify(m)}`);
        if (process.env.BM_E2E_CAPTURAS) {
          const png = await enviar("Page.captureScreenshot", { format: "png" });
          writeFileSync(`${process.env.BM_E2E_CAPTURAS}/solo-modal-${idioma}-320.png`, Buffer.from(png.result.data, "base64"));
        }
        await av(`document.querySelector('dialog.solo-modal button.fechar').click(); 1`);
        await dormir(200);
      }
      if (process.env.BM_E2E_CAPTURAS) {
        const png = await enviar("Page.captureScreenshot", { format: "png" });
        writeFileSync(`${process.env.BM_E2E_CAPTURAS}/solo-${idioma}-${largura}.png`, Buffer.from(png.result.data, "base64"));
      }
    }
  }
  await av("localStorage.removeItem('idioma'); localStorage.removeItem('prefs.solo-por-hino'); 1");
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await av("localStorage.removeItem('prefs.cartoes'); 1");

  // ---- I-56: a rolagem proativa da partitura (a linha de música que toca vai para o topo). Hino 997: 6 `g.system`, 2 compassos por linha, a linha i toca de i a i+1 s, e
  // volta ao compasso 0 aos 6 s. Tela de 412 x 600, "reduzir movimento" ligado (a rolagem é instantânea e a medida, determinística). ----
  await av("sessionStorage.setItem('e2e-rolagem', '1'); 1");
  await enviar("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 600, deviceScaleFactor: 1, mobile: true });
  confere(await abrirHino(997), "hino 997 (6 linhas de música) carregado para a rolagem proativa da partitura");
  // Um calço embaixo da partitura: a página precisa poder rolar até a última linha ficar no topo.
  await av(`(() => { const calco = document.createElement('div'); calco.style.height = '1500px'; document.querySelector('main').appendChild(calco); return 1; })()`);
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(300);
  await av(`document.querySelector('#painel-ouvir button.tocar')?.click(); 1`);
  await dormir(700);
  await av("document.getElementById('aba-partitura').click(); 1");
  await dormir(700);
  if ((await av(`document.querySelector('.chave-karaoke')?.getAttribute('aria-pressed') ?? null`)) === "false") {
    await av("document.querySelector('.chave-karaoke').click(); 1");
    await dormir(300);
  }
  confere((await av("document.querySelectorAll('.mini .pular').length")) === 0 && (await av("!!document.querySelector('.mini')")), "I-18: num hino de uma parte só o miniplayer não tem os botões de pular parte");
  if ((await lido()).tocando) {
    await av("document.querySelector('.mini .acao').click(); 1");
    await dormir(500);
  }
  // Onde a tela está em relação à linha de agora (a do compasso com a barra dourada): a distância do topo dela à base do cabeçalho mais 8 px (a folga de 0,5 rem), e quanto a seguinte passa da base útil.
  const alinhamento = () => av(`(() => {
    const cab = document.querySelector('header').getBoundingClientRect().bottom;
    const css = getComputedStyle(document.documentElement);
    const base = innerHeight - (parseFloat(css.getPropertyValue('--altura-miniplayer')) || 0) - (parseFloat(css.getPropertyValue('--altura-navegacao')) || 0);
    const sistemas = [...document.querySelectorAll('#painel-partitura g.system')];
    const i = sistemas.indexOf(document.querySelector('#painel-partitura line.barra-compasso')?.closest('g.system'));
    const r = (k) => sistemas[k]?.getBoundingClientRect();
    const reg = document.querySelector('#painel-partitura .rolagem');
    const m = document.querySelector('#painel-partitura line.barra-compasso')?.closest('g.measure')?.getBoundingClientRect();
    const rr = reg.getBoundingClientRect();
    return { linha: i, y: Math.round(scrollY), topo: i < 0 ? null : Math.round(r(i).top - (cab + 8)), seguinteSobra: r(i + 1) ? Math.round(r(i + 1).bottom - base) : null, x: Math.round(reg.scrollLeft),
      medida: [...document.querySelectorAll('#painel-partitura g.measure')].indexOf(document.querySelector('#painel-partitura line.barra-compasso')?.closest('g.measure')), cabe: i >= 0 && r(i).top >= cab && r(i).bottom <= base,
      compassoDentro: !!m && m.left >= rr.left - 1 && m.right <= rr.right + 1, faixa: Math.round(base - cab) };
  })()`);
  const irPara = async (s, ms = 600) => {
    await buscar(".mini .busca-entrada", s);
    await dormir(ms);
    return alinhamento();
  };
  const rolarAMao = (y) => av(`(() => { window.dispatchEvent(new WheelEvent('wheel', { deltaY: 40 })); window.scrollTo({ top: ${y}, behavior: 'instant' }); return 1; })()`);
  // Alinhada: a linha no topo (a 0,5 rem). A última linha só rola se não couber (a linha atual e a seguinte cabem inteiras: não rola).
  const ateAnimacoes = async (limiteMs = 10000) => {
    for (const fim = Date.now() + limiteMs; Date.now() < fim; await dormir(100)) if ((await av(`document.getAnimations().length`)) === 0) return;
  };
  const alinhada = (a, linha) => a.linha === linha && (Math.abs(a.topo) <= 2 || (linha === LINHAS_ROLAGEM - 1 && a.cabe));
  const tocarOuPausar = async () => {
    await av("document.querySelector('.mini .acao').click(); 1");
    await dormir(250);
  };

  // O começo do hino: a linha 0 já está à vista e a tela não se move.
  const r0 = await irPara(0.25);
  confere(r0.linha === 0 && r0.y <= 2, `rolagem: no começo (linha 0) a tela não se move: ${JSON.stringify(r0)}`);
  // Entrar numa linha em que a seguinte não cabe: a linha vai para o topo da área útil (a 0,5 rem) e a seguinte aparece inteira embaixo.
  for (const [s, linha] of [[1.25, 1], [2.25, 2], [3.25, 3], [4.25, 4]]) {
    const r = await irPara(s);
    confere(alinhada(r, linha) && r.seguinteSobra <= 1, `rolagem: entrando na linha ${linha} ela fica no topo e a seguinte aparece inteira: ${JSON.stringify(r)}`);
  }
  const rUlt = await irPara(5.25);
  confere(alinhada(rUlt, 5) && rUlt.y > 100, `rolagem: na última linha, que cabe inteira, a tela fica onde está: ${JSON.stringify(rUlt)}`);
  // A volta ao compasso 0 (a estrofe 2), para trás: leva a tela ao topo da página.
  const rVolta = await irPara(6.25);
  confere(rVolta.linha === 0 && rVolta.y <= 2, `rolagem: a volta ao compasso 0 leva a tela ao topo: ${JSON.stringify(rVolta)}`);
  const rTras = await irPara(3.25);
  const rTras2 = await irPara(1.25);
  confere(alinhada(rTras, 3) && alinhada(rTras2, 1), `rolagem: voltar de uma linha adiante para uma anterior alinha também: ${JSON.stringify({ rTras, rTras2 })}`);

  // Zoom: com o zoom menor as linhas cabem, e a tela não rola; voltar ao padrão e subir o zoom realinha (antes o zoom não realinhava nada).
  for (let i = 0; i < 3; i++) await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=menos]').click(); 1");
  await dormir(500);
  await irPara(0.25);
  const rPeq = await irPara(1.25);
  confere(rPeq.linha === 1 && rPeq.y <= 2, `rolagem: a linha atual e a seguinte cabem (zoom 50%): a tela não rola: ${JSON.stringify(rPeq)}`);
  await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=padrao]').click(); 1");
  await dormir(600);
  const rPadrao = await alinhamento();
  confere(alinhada(rPadrao, 1), `rolagem: mudar o zoom realinha a linha de agora: ${JSON.stringify(rPadrao)}`);
  await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=mais]').click(); 1");
  await dormir(600);
  const rMais = await alinhamento();
  confere(alinhada(rMais, 1), `rolagem: aumentar o zoom (125%) realinha a linha de agora: ${JSON.stringify(rMais)}`);
  // Horizontal, por compasso (o slider anda de 1 em 1 s, então o 2º compasso de uma linha só se alcança tocando): o 2º compasso da linha 1, à direita, puxa a região para os lados;
  // o salto ao 1º compasso a traz de volta.
  await irPara(1);
  await tocarOuPausar(); // toca
  let rDir = await alinhamento();
  for (let fim = Date.now() + 2500; Date.now() < fim && !(rDir.medida === 3 && rDir.x > 20); ) {
    await dormir(60);
    rDir = await alinhamento();
  }
  await tocarOuPausar(); // pausa
  const rEsq = await irPara(1);
  confere(rDir.medida === 3 && rDir.x > 20 && rDir.compassoDentro && rEsq.medida === 2 && rEsq.x === 0 && rEsq.compassoDentro, `rolagem: com zoom acima de 100% a região acompanha o compasso na horizontal: ${JSON.stringify({ rDir, rEsq })}`);
  await av("document.querySelector('#painel-partitura .controle-tamanho [data-acao=padrao]').click(); 1");
  await dormir(500);

  // Voltar à aba Partitura com o hino tocando: o karaokê vence a rolagem lembrada.
  await irPara(3.1);
  await tocarOuPausar(); // toca
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(1500);
  await av("document.getElementById('aba-partitura').click(); 1");
  await dormir(800);
  const rVolta2 = await alinhamento();
  confere(rVolta2.linha >= 4 && alinhada(rVolta2, rVolta2.linha) && rVolta2.y > 100, `rolagem: voltando à aba tocando, a linha de agora (${rVolta2.linha}) está alinhada: ${JSON.stringify(rVolta2)}`);
  await tocarOuPausar(); // pausa

  // Rolar à mão: a tela não é desfeita na troca de linha; passados 4 s, volta à linha de agora.
  await irPara(0.4);
  await tocarOuPausar(); // toca
  await rolarAMao(300);
  const t0 = Date.now();
  await dormir(1800); // duas trocas de linha depois
  const rManual = await alinhamento();
  confere(Math.abs(rManual.y - 300) <= 2 && rManual.linha >= 1, `rolagem: depois de rolar à mão, a troca de linha não puxa a tela de volta (linha ${rManual.linha}): ${JSON.stringify(rManual)}`);
  await dormir(Math.max(0, 5000 - (Date.now() - t0)));
  const rDepois = await alinhamento();
  confere(rDepois.linha >= 4 && alinhada(rDepois, rDepois.linha) && Math.abs(rDepois.y - 300) > 100, `rolagem: passados 4 s a tela volta à linha de agora (${rDepois.linha}): ${JSON.stringify(rDepois)}`);
  await tocarOuPausar(); // pausa

  // Um salto (arrastar a barra de progresso) alinha na hora, mesmo com rolagem manual recente: pausado e tocando.
  await rolarAMao(0);
  const rSaltoPausado = await irPara(3.25);
  confere(alinhada(rSaltoPausado, 3), `rolagem: pausado, o salto da barra alinha na hora mesmo depois de rolar à mão: ${JSON.stringify(rSaltoPausado)}`);
  await tocarOuPausar(); // toca
  await rolarAMao(0);
  const rSaltoTocando = await irPara(1.25, 450);
  confere(alinhada(rSaltoTocando, 1), `rolagem: tocando, o salto da barra alinha na hora mesmo depois de rolar à mão: ${JSON.stringify(rSaltoTocando)}`);
  await tocarOuPausar(); // pausa
  // Pausado, rolar à mão não é desfeito sozinho.
  await irPara(3.25);
  await rolarAMao(0);
  await dormir(1200);
  const rPausado = await alinhamento();
  confere(rPausado.y <= 2, `rolagem: pausado, a tela não volta sozinha depois de rolar à mão: ${JSON.stringify(rPausado)}`);

  // Sem "reduzir movimento" a rolagem é a suave do CSS (o código não passa `behavior`): chega ao mesmo alvo.
  await enviar("Emulation.setEmulatedMedia", { features: [] });
  // Ligar as transições de volta põe animações em curso (cabeçalho, miniplayer): o app mede a faixa útil quando decide para onde rolar, e uma medida no meio de uma transição deixa a tela 5 a 6 px fora do alvo,
  // estável (visto só sob carga). Espera as animações acabarem antes de pedir o salto.
  await ateAnimacoes();
  await buscar(".mini .busca-entrada", 4.25);
  // Espera a rolagem ASSENTAR (duas leituras iguais seguidas de `y` e de `topo` E alinhada à linha 4, com limite de 10 s: duas leituras iguais na posição de partida não bastam), em vez de parar na primeira leitura alinhada ou depois de um tempo fixo: sob carga a rolagem suave chega depois.
  let rSuave = await alinhamento();
  for (let fim = Date.now() + 10000, iguais = 0; Date.now() < fim && (iguais < 2 || !alinhada(rSuave, 4)); ) {
    await dormir(150);
    const anterior = rSuave;
    rSuave = await alinhamento();
    iguais = rSuave.y === anterior.y && rSuave.topo === anterior.topo ? iguais + 1 : 0;
  }
  confere(alinhada(rSuave, 4), `rolagem: sem "reduzir movimento" a rolagem suave chega à linha de agora: ${JSON.stringify(rSuave)}`);
  await av("sessionStorage.removeItem('e2e-rolagem'); 1");
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });

  // Partitura de um pacote ANTIGO (sem data-t e data-f): sem halo, e o compasso continua com o fundo (o único destaque que ela tem) mais a barra.
  await av("sessionStorage.setItem('e2e-sem-tempo-nas-notas', '1'); 1");
  confere(await abrirHino(999), "hino 999 carregado com a partitura de pacote antigo (sem o tempo das notas)");
  await av("document.getElementById('aba-ouvir').click(); 1");
  await dormir(300);
  await av(`(() => { const b = document.querySelector('#painel-ouvir button.tocar'); b?.click(); return !!b; })()`);
  await dormir(700);
  await av("document.getElementById('aba-partitura').click(); 1");
  await dormir(600);
  if ((await av(`document.querySelector('.chave-karaoke')?.getAttribute('aria-pressed') ?? null`)) === "false") {
    await av("document.querySelector('.chave-karaoke').click(); 1");
    await dormir(300);
  }
  if ((await lido()).tocando) {
    await av("document.querySelector('.mini .acao').click(); 1");
    await dormir(500);
  }
  await buscar(".mini .busca-entrada", 2);
  await dormir(600);
  const antigo = await av(`(() => ({ retangulos: document.querySelectorAll('#painel-partitura rect.destaque-compasso').length, barras: document.querySelectorAll('#painel-partitura line.barra-compasso').length,
    halos: document.querySelectorAll('#painel-partitura ellipse.destaque-nota').length, notasComTempo: document.querySelectorAll('#painel-partitura [data-t]').length }))()`);
  confere(antigo.notasComTempo === 0 && antigo.retangulos === 1 && antigo.barras === 1 && antigo.halos === 0, `pacote antigo (sem tempo nas notas): compasso com fundo e barra, e nenhum halo: ${JSON.stringify(antigo)}`);
  await av("sessionStorage.removeItem('e2e-sem-tempo-nas-notas'); 1");

  // Nenhum pacote com partituras importado (partituras = []): a aba aparece com o aviso e o botão para Ajustes.
  await av("sessionStorage.setItem('e2e-sem-partituras', '1'); 1");
  confere(await abrirHino(998), "hino 998 carregado de novo, sem partituras importadas");
  await av("document.getElementById('aba-partitura')?.click(); 1");
  await dormir(400); // o Svelte atualiza o DOM depois do clique
  const aviso = await av(`(() => {
    const aba = document.getElementById('aba-partitura');
    if (!aba) return { aba: false };
    const a = document.querySelector('#painel-partitura .sem-pacote a');
    return { aba: true, abas: [...document.querySelectorAll('[role="tab"]')].map((t) => t.id), href: a?.getAttribute('href') ?? null, botao: a?.classList.contains('botao') ?? false,
      svg: !!document.querySelector('#painel-partitura .folha svg'), visivel: !document.getElementById('painel-partitura').hidden };
  })()`);
  confere(aviso.aba && aviso.href === "/ajustes?abrir=partituras" && aviso.botao && !aviso.svg && aviso.visivel, `sem pacote com partituras: a aba aparece com o aviso e o botão para Ajustes: ${JSON.stringify(aviso)}`);
  // REQ-009: com só o pacote de exemplo (nenhum hinário baixado), o aviso manda baixar o hinário antes e leva ao hinário em Ajustes, com o Conteúdo aberto.
  await av("sessionStorage.setItem('e2e-exemplo', '1'); 1");
  confere(await abrirHino(998), "hino 998 carregado só com o pacote de exemplo");
  await av("document.getElementById('aba-partitura')?.click(); 1");
  await dormir(400);
  const avisoExemplo = await av(`(() => { const a = document.querySelector('#painel-partitura .sem-pacote a'); const p = document.querySelector('#painel-partitura .sem-pacote p'); return { href: a?.getAttribute('href') ?? null, texto: p?.textContent ?? '' }; })()`);
  confere(avisoExemplo.href === "/ajustes?abrir=hinario" && /hymnal first|primeiro o hinário|primero el himnario/i.test(avisoExemplo.texto), `só com o pacote de exemplo: o aviso da aba Partitura manda baixar o hinário antes e leva a ?abrir=hinario: ${JSON.stringify(avisoExemplo)}`);
  // Só os hinos de exemplo (nenhum pacote importado): a lista é simples (sem cabeçalho de coleção) e os hinos de exemplo não mostram número.
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-afinador')`)); ) await dormir(250);
  for (let fim = Date.now() + 15000; Date.now() < fim && !(await av(`!!document.querySelector('li > a')`)); ) await dormir(250);
  const soExemplos = await av(`({ colecoes: document.querySelectorAll('.colecao').length, linhas: document.querySelectorAll('#painel-hinos li > a').length, numeros: document.querySelectorAll('#painel-hinos li > a .num').length })`);
  confere(soExemplos.colecoes === 0 && soExemplos.linhas > 0 && soExemplos.numeros === 0, `só com o pacote de exemplo: a lista é simples e os hinos de exemplo não mostram número: ${JSON.stringify(soExemplos)}`);
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/ajustes?abrir=hinario` });
  // A primeira visita a /ajustes compila a rota a frio no Vite (aquecida junto das outras no começo); espera o hinário existir e o Conteúdo abrir, até 40 s.
  const hinarioPronto = () => av(`!!document.getElementById('hinario') && document.getElementById('conteudo')?.open === true`);
  for (let fim = Date.now() + 40000; Date.now() < fim && !(await hinarioPronto()); ) await dormir(250);
  if (!(await hinarioPronto())) {
    const pag = await av(`({ readyState: document.readyState, url: location.href, corpo: (document.body?.innerText ?? '').replace(/\\s+/g, ' ').slice(0, 200) })`);
    confere(false, `?abrir=hinario: o hinário não apareceu com o Conteúdo aberto em até 40 s: ${JSON.stringify(pag)}`);
  }
  // A rolagem até o hinário é suave (`scroll-behavior: smooth`): espera a posição assentar antes de medir. O título pode ficar alguns pixels acima do topo (o conteúdo acima ainda se acomoda depois da rolagem): o que importa é estar à vista.
  await av(`new Promise((r) => { let antes = -1, iguais = 0; const t = setInterval(() => { iguais = window.scrollY === antes ? iguais + 1 : 0; antes = window.scrollY; if (iguais >= 4) { clearInterval(t); r(1); } }, 100); setTimeout(() => { clearInterval(t); r(1); }, 5000); })`);
  const aoHinario = await av(`(() => { const h = document.getElementById('hinario'); const r = h?.getBoundingClientRect(); return { aberto: document.getElementById('conteudo')?.open === true, visivel: !!r && r.top >= -24 && r.top < window.innerHeight, topo: Math.round(r?.top ?? -9999), rolagem: Math.round(window.scrollY), altura: window.innerHeight }; })()`);
  confere(aoHinario.aberto && aoHinario.visivel, `?abrir=hinario abre o Conteúdo e deixa o hinário à vista: ${JSON.stringify(aoHinario)}`);
  await av("sessionStorage.removeItem('e2e-exemplo'); 1");
  await av("sessionStorage.removeItem('e2e-sem-partituras'); sessionStorage.setItem('e2e-falha-partitura', '1'); 1");

  // Falha na leitura da partitura: o aviso de erro traz "Tentar de novo", e ele lê outra vez (não fica preso para sempre).
  confere(await abrirHino(999), "hino 999 carregado para o teste de falha da partitura");
  await av("document.getElementById('aba-partitura')?.click(); 1");
  await dormir(600);
  const falhou = await av(`({ alerta: !!document.querySelector('#painel-partitura [role="alert"]'), botao: !!document.querySelector('#painel-partitura .tentar'), svg: !!document.querySelector('#painel-partitura .folha svg') })`);
  confere(falhou.alerta && falhou.botao && !falhou.svg, `leitura que falha: aviso de erro com o botão de tentar de novo: ${JSON.stringify(falhou)}`);
  // trocar de aba e voltar NÃO repete sozinho (o erro continua à vista)
  await av("document.getElementById('aba-letra').click(); 1");
  await dormir(200);
  await av("document.getElementById('aba-partitura').click(); 1");
  await dormir(400);
  confere(await av(`!!document.querySelector('#painel-partitura [role="alert"]') && !document.querySelector('#painel-partitura .folha svg')`), "trocar de aba e voltar não esconde o erro nem repete sozinho");
  await av("document.querySelector('#painel-partitura .tentar')?.click(); 1");
  await dormir(700);
  const refeito = await av(`({ alerta: !!document.querySelector('#painel-partitura [role="alert"]'), svg: !!document.querySelector('#painel-partitura .folha svg'), botao: !!document.querySelector('#painel-partitura .tentar') })`);
  confere(!refeito.alerta && refeito.svg && !refeito.botao, `"Tentar de novo" lê a partitura outra vez e ela aparece: ${JSON.stringify(refeito)}`);

  // Tela inicial: a logo do app tem o tamanho do botão de Ajustes (o hambúrguer/engrenagem), e a barra não cresce por causa dela.
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.querySelector('.barra .logo') && !!document.querySelector('.barra .acao a')`)); ) await dormir(250);
  const marca = await av(`(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.width * 100) / 100, a: Math.round(b.height * 100) / 100 }; };
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return { logo: r(document.querySelector('.barra .logo')), botao: r(document.querySelector('.barra .acao a')), barraRem: Math.round((document.querySelector('.barra').getBoundingClientRect().height / rem) * 100) / 100,
      carregou: document.querySelector('.barra .logo').naturalWidth > 0 };
  })()`);
  confere(marca.logo.l === marca.botao.l && marca.logo.a === marca.botao.a, `a logo tem o tamanho do botão de Ajustes: ${JSON.stringify(marca)}`);
  confere(marca.carregou && marca.barraRem <= 3.6, `a imagem da logo carrega e a barra continua com ~3,5rem (${marca.barraRem}rem)`);

  // Ajustes: o hinário não se importa mais de arquivo (baixa-se do servidor, como as partituras): não há seletor de arquivo na tela.
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/ajustes` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('conteudo')`)); ) await dormir(250);
  // Os blocos de Ajustes são cartões fechados de saída, com o estado na linha de cima (I-24): o Conteúdo mostra o hinário, as partituras e os sons.
  const resumoFechado = await av(`(() => { const d = document.getElementById('conteudo'); return { aberto: d.open, resumo: d.querySelector('summary').innerText.replace(/\\s+/g, ' ') }; })()`);
  confere(!resumoFechado.aberto && /\d+\s+(scores?|partituras?|hymns?\/scores?|hinos?\/partituras?|himnos?\/partituras?)/i.test(resumoFechado.resumo), `Ajustes: o cartão Conteúdo começa fechado e mostra o estado na linha de cima: ${JSON.stringify(resumoFechado)}`);
  // O texto de um cartão fechado não é renderizado: abre o Conteúdo antes de ler o que há dentro (hinário, partituras, sons).
  await av("document.getElementById('conteudo').open = true; 1");
  await dormir(400);
  const semArquivo = await av(`document.querySelectorAll('input[type="file"]').length`);
  confere(semArquivo === 0, `Ajustes não tem mais o botão de importar hinário de arquivo: ${semArquivo} seletores`);

  // Conteúdo: o resumo traz só as QUANTIDADES (sem o nome do hinário) e cada bloco diz quantos itens tem, o tamanho e o estado; a explicação
  // de cada seção (texto longo) fica escondida e o ⓘ ao lado a mostra, instalada ou não a seção.
  const blocoB = await av(`(() => {
    const resumo = document.querySelector('#conteudo summary .resumo').innerText.replace(/\\s+/g, ' ').trim();
    const linhas = [...document.querySelectorAll('#conteudo .pacote')].map((l) => l.innerText.replace(/\\s+/g, ' ').trim());
    const infos = [...document.querySelectorAll('#conteudo button.info')];
    return { resumo, linhas, nInfo: infos.length, expandidos: infos.map((b) => b.getAttribute('aria-expanded')), controles: infos.map((b) => b.getAttribute('aria-controls')),
      explicaHinario: !!document.getElementById('explica-hinario'), explicaPartituras: !!document.getElementById('explica-partituras'), explicaSons: !!document.getElementById('explica-sons') };
  })()`);
  confere(/^\d+\s+(hymns?|hinos?|himnos?)\b/i.test(blocoB.resumo) && !/Hin[áa]rio\s+\d|Hymnal\s+\d/i.test(blocoB.resumo), `Conteúdo: o resumo do cartão traz só as quantidades, sem o nome do hinário: ${JSON.stringify(blocoB.resumo)}`);
  confere(/\d+\s+(hymns?|hinos?|himnos?)\s·.*\s·\s(Installed|Instalado)/i.test(blocoB.linhas[0] ?? "") && blocoB.linhas.length === 2 && /\d+\s+(instruments?|instrumentos?)\s·.*\s·\s/i.test(blocoB.linhas.at(-1) ?? ""), `Conteúdo: o hinário e os sons dizem a quantidade, o tamanho e o estado numa linha (as partituras são um resumo, sem linhas até abrir a lista): ${JSON.stringify(blocoB.linhas)}`);
  confere(!blocoB.explicaHinario && !blocoB.explicaPartituras && !blocoB.explicaSons && blocoB.nInfo === 4 && blocoB.expandidos.every((e) => e === "false") && blocoB.controles.every((c) => c === null), `Conteúdo: a explicação das três seções fica escondida e os quatro ⓘ (hinário, partituras, atualizações, que só existe com pacote novo, e sons) aparecem fechados (sem aria-controls): ${JSON.stringify(blocoB)}`);
  await av(`document.querySelector('#conteudo button.info').click(); 1`);
  await dormir(200);
  const infoAberto = await av(`(() => { const b = document.querySelector('#conteudo button.info'); const p = document.getElementById('explica-hinario'); return { expandido: b.getAttribute('aria-expanded'), controla: b.getAttribute('aria-controls'), texto: !!p && p.innerText.length > 20 }; })()`);
  await av(`document.querySelector('#conteudo button.info').click(); 1`);
  await dormir(200);
  const infoFechado = await av(`({ expandido: document.querySelector('#conteudo button.info').getAttribute('aria-expanded'), texto: !!document.getElementById('explica-hinario') })`);
  confere(infoAberto.expandido === "true" && infoAberto.controla === "explica-hinario" && infoAberto.texto && infoFechado.expandido === "false" && !infoFechado.texto, `Conteúdo: o ⓘ mostra a explicação do hinário e esconde de novo: ${JSON.stringify({ infoAberto, infoFechado })}`);

  // O card Partituras (um pacote por instrumento, no molde dos sons gravados): com o Dó instalado, a linha dele mostra "Instalada" e Remover e as outras seis
  // oferecem Baixar; só um tom instalado, então não há a escolha "Mostrar partitura em". Remover chama só o comando de remover partituras (com o tom).
  // O card é um resumo (o que está instalado); a lista dos instrumentos abre em "Gerenciar instrumentos…".
  const resumo1 = await av(`({ texto: document.getElementById('partituras-resumo')?.innerText ?? '', aberta: document.getElementById('partituras-gerenciar')?.getAttribute('aria-expanded') })`);
  confere(/Installed|Instaladas|Instaladas/i.test(resumo1.texto) && resumo1.aberta === "false", `card Partituras: o resumo diz o que está instalado e a lista começa fechada: ${JSON.stringify(resumo1)}`);
  // O resumo é uma linha só, com a contagem de atualizações; o 2º ⓘ explica quais instrumentos e o que a atualização faz.
  confere(/●\s*1\s+(update|atualização|actualización)/i.test(resumo1.texto), `card Partituras: o resumo traz a contagem de atualizações na mesma linha: ${JSON.stringify(resumo1.texto)}`);
  await av(`[...document.querySelectorAll('#partituras button.info')].at(-1).click(); 1`);
  await dormir(200);
  const infoAtual = await av(`({ texto: document.getElementById('explica-atualizacao')?.innerText ?? '', botoes: document.querySelectorAll('#partituras button.info').length })`);
  confere(infoAtual.botoes === 2 && /newer package|pacote mais novo|paquete más nuevo/i.test(infoAtual.texto), `card Partituras: o 2º ⓘ mostra a explicação da atualização: ${JSON.stringify(infoAtual)}`);
  await av(`document.getElementById('partituras-gerenciar').click(); 1`);
  await dormir(300);
  const card1 = await av(`(() => { const c = document.querySelector('#partituras'); const ls = [...(c?.querySelectorAll('.pacote') ?? [])]; const bs = (l) => [...l.querySelectorAll('button:not(.info)')].map((b) => b.textContent.trim());
    return { achou: !!c, linhas: ls.length, primeira: ls[0]?.innerText ?? '', botoesDaPrimeira: ls[0] ? bs(ls[0]) : [], baixarNasOutras: ls.slice(1).filter((l) => bs(l).length === 0 && l.querySelector('input[type=checkbox]') && /Download|Baixar|Descargar/i.test(l.innerText)).length, acao: document.getElementById('partituras-acao')?.innerText ?? null, escolha: !!document.getElementById('rotulo-tom-partitura') }; })()`);
  confere(card1.achou && card1.linhas === 7 && /installed|instalada/i.test(card1.primeira) && !/not installed|não instalada|no instalada/i.test(card1.primeira) && card1.botoesDaPrimeira.length === 1 && card1.baixarNasOutras === 6 && !card1.escolha, `card Partituras: 7 instrumentos, o Dó instalado (só Remover) e os outros 6 com caixa de seleção "Baixar", sem a escolha do tom: ${JSON.stringify(card1)}`);
  // O Dó está instalado sem registro de versão (como quem instalou antes do aviso de atualização): a linha diz "Atualização disponível" e o botão único oferece Atualizar.
  confere(/Update available|Atualização disponível|Actualización disponible/i.test(card1.primeira) && /Update|Atualizar|Actualizar/i.test(card1.acao ?? ""), `Dó sem registro de versão: a linha avisa a atualização e o botão único oferece Atualizar: ${JSON.stringify({ primeira: card1.primeira, acao: card1.acao })}`);
  // Marcar um instrumento (Si♭, o último) soma ao botão único: "Baixar e atualizar".
  await av(`[...document.querySelectorAll('#partituras .pacote')].at(-1).querySelector('input[type=checkbox]').click(); 1`);
  await dormir(200);
  const acao2 = await av(`document.getElementById('partituras-acao')?.innerText ?? ''`);
  confere(/Download|Baixar|Descargar/i.test(acao2) && /Update|Atualizar|Actualizar/i.test(acao2), `marcar o Si♭: o botão único passa a baixar e atualizar: ${JSON.stringify(acao2)}`);
  await av(`[...document.querySelectorAll('#partituras .pacote')].at(-1).querySelector('input[type=checkbox]').click(); 1`);
  await av(`document.querySelector('#partituras .pacote button:not(.info)').click(); 1`);
  await dormir(300);
  // Remover pede a confirmação na própria linha (UX-008): só ao confirmar o comando roda.
  await av(`document.querySelector('#partituras .confirma .perigo').click(); 1`);
  await dormir(600);
  const card2 = await av(`(() => { const c = document.querySelector('#partituras'); const ls = [...c.querySelectorAll('.pacote')]; return { removeu: window.__removeu ?? 0, tom: window.__removeuTom ?? null, naoInstaladas: ls.filter((l) => /not installed|não instalada|no instalada/i.test(l.innerText)).length, baixar: ls.filter((l) => l.querySelector('input[type=checkbox]') && /Download|Baixar|Descargar/i.test(l.innerText)).length, entradaArquivo: c.querySelectorAll('input[type="file"]').length }; })()`);
  confere(card2.removeu === 1 && card2.tom === "do", `Remover chama o comando que apaga só as partituras do tom (1 vez, "do"): ${JSON.stringify(card2)}`);
  // Depois de remover, os 7 instrumentos estão "Não instalada" com o botão Baixar (o manifesto do app publica os 7); em nenhum há importação de arquivo.
  const publicados = JSON.parse(readFileSync(join(RAIZ, "src/lib/partituras/manifesto.json"), "utf-8")).pacotes.length;
  confere(card2.naoInstaladas === publicados && card2.baixar === publicados && card2.entradaArquivo === 0, `sem partituras: os ${publicados} instrumentos do manifesto ficam "Não instalada" com a caixa Baixar, sem importar arquivo: ${JSON.stringify(card2)}`);

  // ---- Tela inicial com abas (I-28) e o afinador (I-13, etapa 1: dar o tom) ----
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-afinador')`)); ) await dormir(250);
  await dormir(500);
  const abasInicio = await av(`({ abas: [...document.querySelectorAll('[role="tab"]')].map((a) => a.id), hinos: !document.getElementById('painel-hinos').hidden, afinador: !document.getElementById('painel-afinador').hidden })`);
  confere(abasInicio.abas.join() === "aba-hinos,aba-afinador,aba-gravador,aba-metronomo" && abasInicio.hinos && !abasInicio.afinador, `a tela inicial tem as abas Hinos, Afinador, Gravador e Metrônomo e abre em Hinos: ${JSON.stringify(abasInicio)}`);

  // O Metrônomo (I-20): espia o `start()` dos osciladores (quando cada clique foi agendado e com que frequência) e o número de AudioContext criados. A 240 bpm (0,25 s por clique) conferimos
  // o agendamento no relógio de áudio, o acento do 1º tempo, que o clique CONTINUA com a página escondida (a tela bloqueada) e que para ao tocar em Parar.
  await av(`document.getElementById('aba-metronomo').click(); 1`);
  await dormir(300);
  await av(`(() => {
    window.__cliques = []; window.__ctxs = 0;
    const O = window.AudioContext;
    window.AudioContext = class extends O { constructor(...a) { super(...a); window.__ctxs++; } };
    const start = AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start = function (when) { window.__cliques.push({ when, agora: this.context.currentTime, hz: this.frequency ? this.frequency.value : 0 }); return start.apply(this, arguments); };
    return 1; })()`);
  await av(`(() => { const b = [...document.querySelectorAll('#painel-metronomo .passo button')].find((x) => x.textContent.trim() === '+5'); for (let i = 0; i < 36; i++) b.click(); return 1; })()`);
  await dormir(200);
  const antesMet = await av(`({ painel: !document.getElementById('painel-metronomo').hidden, bpm: document.querySelector('#painel-metronomo .passo output').textContent.trim(), ctxs: window.__ctxs, cliques: window.__cliques.length, botoes: [...document.querySelectorAll('#painel-metronomo .compasso input[type=radio][name=compasso]')].length, marcados: [...document.querySelectorAll('#painel-metronomo .compasso input[type=radio]:checked')].map((i) => i.value), pilulas: document.querySelectorAll('#painel-metronomo .compasso .segmentado').length })`);
  confere(antesMet.painel && /240/.test(antesMet.bpm) && antesMet.ctxs === 0 && antesMet.cliques === 0 && antesMet.botoes === 6 && antesMet.pilulas === 2 && antesMet.marcados.length === 1, `Metrônomo: a aba abre, o andamento chega a 240, os 6 compassos são 2 pílulas de um grupo só (uma opção marcada) e NENHUM áudio nasce antes do toque em Iniciar: ${JSON.stringify(antesMet)}`);
  // Compostos: "Marcar" só aparece no 6, 9 e 12; "Só os tempos" deixa 2 marcas no 6/8 (as de cada grupo de 3) e é lembrado no aparelho. Volta ao 4 e ao padrão para não mexer no resto.
  const marcarSimples = await av(`({ marcar: !!document.querySelector('input[name="metronomo-marcar"]'), marcas: document.querySelectorAll('.pendulo .tempo').length, divisorias: document.querySelectorAll('.pendulo .divisoria').length })`);
  await av(`document.querySelector('input[name="compasso"][value="6"]').click(); 1`);
  await dormir(300);
  const marcarComposto = await av(`({ marcar: document.querySelectorAll('input[name="metronomo-marcar"]').length, marcas: document.querySelectorAll('.pendulo .tempo').length, medias: document.querySelectorAll('.pendulo .tempo.medio').length, divisorias: document.querySelectorAll('.pendulo .divisoria').length })`);
  await av(`document.querySelector('input[name="metronomo-marcar"][value="tempo"]').click(); 1`);
  await dormir(300);
  const marcarTempos = await av(`({ divisorias: [...document.querySelectorAll('.pendulo .divisoria')].map((d) => d.style.left), marcas: document.querySelectorAll('.pendulo .tempo').length, medias: document.querySelectorAll('.pendulo .tempo.medio').length, guardado: JSON.parse(localStorage.getItem('prefs.metronomo') || '{}').porTempo, linha: document.getElementById('metronomo-por-tempo')?.textContent || '', soLeitor: (() => { const e = document.getElementById('metronomo-por-tempo'); return !!e && e.classList.contains('so-leitor') && e.getBoundingClientRect().width <= 2; })() })`);
  await av(`document.querySelector('input[name="metronomo-marcar"][value="colcheia"]').click(); document.querySelector('input[name="compasso"][value="4"]').click(); 1`);
  await dormir(200);
  confere(!marcarSimples.marcar && marcarSimples.marcas === 4 && marcarComposto.marcar === 2 && marcarComposto.marcas === 6 && marcarComposto.medias === 1 && marcarTempos.marcas === 2 && marcarTempos.medias === 0 && marcarTempos.guardado === true
    && marcarSimples.divisorias === 0 && marcarComposto.divisorias === 0 && marcarTempos.divisorias.length === 2 && marcarTempos.divisorias[0] === '33.333%' && marcarTempos.divisorias[1] === '66.667%'
    && marcarTempos.soLeitor && /1 (clique|click)/i.test(marcarTempos.linha),
    `Metrônomo (texto só para o leitor de tela, não visível): "Marcar" só aparece nos compostos; no 6/8 "Só os tempos" deixa 2 marcas (sem a média), divide a barra do pêndulo em 3 (2 divisórias) e é lembrado: ${JSON.stringify({ marcarSimples, marcarComposto, marcarTempos })}`);
  // O círculo de gravar do Metrônomo: na mesma linha do Iniciar (uma pílula só). O Chrome do teste não tem fone, então o círculo fica DESLIGADO e a explicação (só para o leitor de tela, ligada por aria-describedby) diz por quê.
  const circuloMet = await av(`(() => { const c = document.getElementById('gravar-com-metronomo'); const i = document.getElementById('metronomo-iniciar'); return { existe: !!c, desligado: c?.getAttribute('aria-disabled') === 'true' && !c.disabled, nome: c?.getAttribute('aria-label'), irmaos: !!c && c.closest('.principal') === i.closest('.principal'), ajuda: document.getElementById('gravar-com-metronomo-ajuda')?.textContent ?? '', soLeitor: document.getElementById('gravar-com-metronomo-ajuda')?.classList.contains('so-leitor') }; })()`);
  confere(circuloMet.existe && circuloMet.desligado === true && circuloMet.nome === 'Record' && circuloMet.irmaos && /headphones/.test(circuloMet.ajuda) && circuloMet.soLeitor === true, 'Metrônomo: o círculo de gravar fica ao lado do Iniciar, desligado sem fone, com a explicação só para o leitor de tela: ' + JSON.stringify(circuloMet));
  // O círculo desligado sem fone leva a atenção ao botão de troca rápida, que no Metrônomo leva ao Gravador (o botão está à vista e pisca ao toque).
  await av(`document.getElementById('gravar-com-metronomo').click(); 1`);
  await dormir(150);
  const trocaMet = await av(`(() => { const b = document.getElementById('troca-rapida'); return { existe: !!b, visivel: !!b && !document.querySelector('.troca.escondido'), piscando: !!document.querySelector('.troca.chamando'), nome: b?.getAttribute('aria-label') }; })()`);
  confere(trocaMet.existe && trocaMet.visivel && trocaMet.piscando, 'Metrônomo: o toque no círculo de gravar desligado faz o botão de troca rápida piscar: ' + JSON.stringify(trocaMet));
  await av(`document.getElementById('troca-rapida').click(); 1`);
  await dormir(400);
  const foiAoGravador = await av(`document.getElementById('aba-gravador').getAttribute('aria-selected') === 'true'`);
  confere(foiAoGravador === true, 'Metrônomo: o botão de troca rápida leva à aba Gravador');
  await av(`document.getElementById('aba-metronomo').click(); 1`);
  await dormir(300);
  await av(`document.getElementById('metronomo-iniciar').click(); 1`);
  // Espera por estado, não por tempo: com o runner carregado o primeiro clique atrasa e 3 s fixos davam só 9 cliques.
  for (let fim = Date.now() + 15000; Date.now() < fim && (await av(`window.__cliques.length`)) < 12; ) await dormir(100);
  const m1 = await av(`window.__cliques.map((c) => ({ w: c.when, a: c.agora, hz: c.hz }))`);
  const dif = m1.slice(1).map((c, i) => c.w - m1[i].w);
  confere(m1.length >= 10 && m1.every((c) => c.w - c.a > 0) && dif.every((d) => Math.abs(d - 0.25) < 0.001) && new Set(m1.map((c) => c.w)).size === m1.length, `Metrônomo: a 240 bpm os cliques são agendados à frente, a cada 0,25 s (±1 ms) e sem repetição: ${m1.length} cliques, desvio máx ${Math.max(...dif.map((d) => Math.abs(d - 0.25))).toFixed(6)}`);
  confere(m1.every((c, i) => (i % 4 === 0 ? c.hz > 1200 : c.hz < 1200)), `Metrônomo: o 1º tempo de cada compasso de 4 é o forte (mais agudo): ${m1.slice(0, 8).map((c) => Math.round(c.hz)).join(',')}`);
  const estado1 = await av(`({ pressionado: document.getElementById('metronomo-iniciar').getAttribute('data-ativo'), recente: [...document.querySelectorAll('#painel-metronomo .recentes button')].map((b) => b.textContent.trim()), pos: document.querySelector('#painel-metronomo .pendulo').dataset.posicao, aceso: document.querySelector('#painel-metronomo .pendulo').dataset.aceso })`);
  confere(estado1.pressionado === 'true' && estado1.recente.length === 1 && /240/.test(estado1.recente[0]) && estado1.aceso !== '', `Metrônomo: ligado, a lista dos últimos tem o 240 · 4 tempos e a bolinha anda na trilha: ${JSON.stringify(estado1)}`);
  // A posição é medida pelas caixas na tela (o pêndulo anda por transform), então há uma folga de poucos pixels nas pontas (±0,03).
  // O pêndulo VAI E VOLTA: cada clique é uma ponta. Amostra a posição a cada 40 ms durante ~2 s (8 cliques a 240 bpm): ela fica entre 0 e 1, encosta nas duas pontas, muda de
  // sentido várias vezes e nunca dá um salto grande (um deslizar sempre para a direita voltaria de 1 a 0 de uma vez).
  const amostras = [];
  for (let i = 0; i < 50; i++) {
    amostras.push(await av(`(() => { const t = document.querySelector('#painel-metronomo .trilha').getBoundingClientRect(); const b = document.querySelector('#painel-metronomo .bola').getBoundingClientRect(); return (b.left + b.width / 2 - t.left) / t.width; })()`));
    await dormir(40);
  }
  const saltos = amostras.slice(1).map((v, i) => Math.abs(v - amostras[i]));
  let viradas = 0;
  for (let i = 2; i < amostras.length; i++) if ((amostras[i] - amostras[i - 1]) * (amostras[i - 1] - amostras[i - 2]) < -1e-6) viradas++;
  confere(amostras.every((v) => v >= -0.03 && v <= 1.03) && Math.min(...amostras) < 0.12 && Math.max(...amostras) > 0.88 && viradas >= 4 && Math.max(...saltos) < 0.6, `Metrônomo: o pêndulo vai e volta (pontas ${Math.min(...amostras).toFixed(2)} e ${Math.max(...amostras).toFixed(2)}, ${viradas} viradas, maior salto ${Math.max(...saltos).toFixed(2)})`);
  // Escondido (tela bloqueada): o clique continua, e a grade segue em 0,25 s.
  const antesEsc = (await av(`window.__cliques.length`));
  await av(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); 1`);
  await dormir(2500);
  const m2 = await av(`window.__cliques.map((c) => c.when)`);
  const dif2 = m2.slice(1).map((w, i) => w - m2[i]);
  confere(m2.length > antesEsc + 6 && dif2.every((d) => Math.abs(d - 0.25) < 0.001), `Metrônomo: com a página escondida o clique CONTINUA (antes ${antesEsc}, depois ${m2.length}) e a grade segue em 0,25 s (maior desvio ${Math.max(...dif2.map((d) => Math.abs(d - 0.25))).toFixed(4)}; intervalos fora: ${JSON.stringify(dif2.map((d, i) => [i, +d.toFixed(4)]).filter(([, d]) => Math.abs(d - 0.25) >= 0.001).slice(0, 5))})`);
  await av(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); 1`);
  await av(`document.getElementById('metronomo-iniciar').click(); 1`);
  await dormir(400);
  const aoParar = await av(`window.__cliques.length`);
  await dormir(1200);
  const depoisParar = await av(`({ n: window.__cliques.length, pressionado: document.getElementById('metronomo-iniciar').getAttribute('data-ativo') })`);
  confere(depoisParar.pressionado === 'false' && depoisParar.n === aoParar, `Metrônomo: ao tocar em Parar nenhum clique novo é agendado (${aoParar} → ${depoisParar.n})`);
  // Compassos compostos (MET-001): o 1º clique de cada grupo de 3 é de tamanho médio, os grupos se separam, e a tela diz quantos tempos pontuados por minuto são (bpm ÷ 3).
  const compassoAntes = await av(`document.querySelector('#painel-metronomo input[name="compasso"]:checked').value`);
  const marcasDoCompasso = async (n) => {
    await av(`document.querySelector('#painel-metronomo input[name="compasso"][value="${n}"]').click(); 1`);
    await dormir(200);
    return av(`({ marcas: document.querySelectorAll('#painel-metronomo .tempos .tempo').length, medias: document.querySelectorAll('#painel-metronomo .tempo.medio').length, fortes: document.querySelectorAll('#painel-metronomo .tempo.forte').length, porTempo: document.getElementById('metronomo-por-tempo')?.textContent.trim() ?? null })`);
  };
  const m6 = await marcasDoCompasso(6);
  const m12 = await marcasDoCompasso(12);
  const m4 = await marcasDoCompasso(4);
  confere(m6.marcas === 6 && m6.medias === 1 && m6.fortes === 1 && /\d/.test(m6.porTempo ?? "") && m12.marcas === 12 && m12.medias === 3 && m12.porTempo !== null && m4.medias === 0 && m4.porTempo === null, `Metrônomo: nos compostos há uma marca média por grupo de 3 (6/8: 1; 12/8: 3) e a linha dos tempos pontuados; nos simples nenhuma: ${JSON.stringify({ m6, m12, m4 })}`);
  await av(`document.querySelector('#painel-metronomo input[name="compasso"][value="${compassoAntes}"]').click(); 1`);
  await dormir(200);

  await av(`document.getElementById('aba-hinos').click(); 1`);
  await dormir(300);

  // A busca da lista sobrevive à troca de aba (os painéis ficam montados).
  await av(`(() => { const i = document.querySelector('#painel-hinos input[type="search"]'); i.value = '998'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await dormir(200);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(500);
  const noAfinador = await av(`({ hinos: document.getElementById('painel-hinos').hidden, afinador: !document.getElementById('painel-afinador').hidden, selecionada: document.getElementById('aba-afinador').getAttribute('aria-selected') })`);
  confere(noAfinador.hinos && noAfinador.afinador && noAfinador.selecionada === "true", `trocar para o Afinador mostra o painel dele e esconde a lista: ${JSON.stringify(noAfinador)}`);

  // Mede o SOM que o app gera, com o analisador que o app expõe só no servidor de desenvolvimento: autocorrelação com interpolação parabólica.
  const hzDoTom = `(() => {
    const t = window.__bmTom;
    if (!t) return { erro: 'sem sonda' };
    const an = t.analisador, buf = new Float32Array(an.fftSize);
    an.getFloatTimeDomainData(buf);
    const sr = an.context.sampleRate, n = buf.length, lagMax = Math.floor(sr / 60), lagMin = Math.floor(sr / 1500);
    let energia = 0; for (let i = 0; i < n; i++) energia += buf[i] * buf[i];
    if (energia / n < 1e-6) return { erro: 'silêncio', rms: Math.sqrt(energia / n) };
    const r = new Float64Array(lagMax + 2);
    for (let lag = lagMin - 1; lag <= lagMax + 1; lag++) { let a = 0; for (let i = 0; i + lag < n; i++) a += buf[i] * buf[i + lag]; r[lag] = a; }
    let max = 0; for (let lag = lagMin; lag <= lagMax; lag++) if (r[lag] > max) max = r[lag];
    let melhor = -1;
    for (let lag = lagMin; lag <= lagMax; lag++) if (r[lag] > 0.97 * max && r[lag] >= r[lag - 1] && r[lag] >= r[lag + 1]) { melhor = lag; break; }
    if (melhor < 0) return { erro: 'sem pico' };
    const a = r[melhor - 1], b = r[melhor], c = r[melhor + 1], d = a - 2 * b + c;
    const lagFino = d === 0 ? melhor : melhor + (a - c) / (2 * d);
    return { hz: sr / lagFino, tocando: t.tocando, pedida: t.frequencia, rms: Math.sqrt(energia / n) };
  })()`;
  const clicarGrande = (indice) => av(`document.querySelectorAll('#painel-afinador :is(.grande, .tocar-nota)')[${indice}].click(); 1`);

  // "Outra nota" é um cartão FECHADO de saída (com a nota e a frequência na linha de cima) e o volume não está na tela (é o do celular).
  const fechado = await av(`(() => { const d = document.querySelector('#painel-afinador details'); return { aberto: d.open, resumo: d.querySelector('summary').textContent.replace(/\\s+/g, ' ').trim(), controleDeVolume: document.querySelectorAll('#painel-afinador input[type="range"]').length }; })()`);
  confere(fechado.aberto === false && /C4.*262|Dó4.*262|Do4.*262/.test(fechado.resumo) && fechado.controleDeVolume === 0, `Afinador: "Outra nota" começa fechado, mostra a nota e a frequência, e não há controle de volume na tela: ${JSON.stringify(fechado)}`);
  await clicarGrande(0); // Lá 440 Hz
  await dormir(900);
  const la = await av(hzDoTom);
  confere(la.hz && Math.abs(la.hz - 440) <= 1 && la.tocando, `o Lá toca a 440 Hz (medido no som gerado, com folga de 1 Hz): ${JSON.stringify(la)}`);
  const pressionado = await av(`document.querySelectorAll('#painel-afinador :is(.grande, .tocar-nota)')[0].getAttribute('data-ativo')`);
  confere(pressionado === "true", `o botão do Lá fica pressionado enquanto toca: data-ativo=${pressionado}`);

  // Outra nota: Mi♭4 (311,13 Hz). Ligar a outra nota com o Lá soando TROCA de nota; mudar a oitava com ela soando a afina na hora (Mi♭5, 622,25 Hz).
  await av(`document.querySelector('#painel-afinador details summary').click(); 1`); // abre o cartão, como a pessoa faria
  await dormir(300);
  await av(`document.querySelector('#painel-afinador input[type="radio"][value="3"]').click(); 1`);
  await clicarGrande(1);
  await dormir(900);
  const mib4 = await av(hzDoTom);
  confere(mib4.hz && Math.abs(mib4.hz - 311.127) <= 1, `o Mi♭4 toca a 311,13 Hz, trocando o Lá: ${JSON.stringify(mib4)}`);
  await av(`[...document.querySelectorAll('#painel-afinador .oitava button')].find((b) => /up|acima|arriba/i.test(b.getAttribute('aria-label'))).click(); 1`);
  await dormir(900);
  const mib5 = await av(hzDoTom);
  confere(mib5.hz && Math.abs(mib5.hz - 622.254) <= 2, `subir a oitava com a nota soando a afina na hora (Mi♭5, 622,25 Hz): ${JSON.stringify(mib5)}`);
  // A11Y-002, A11Y-003, A11Y-006, A11Y-007, A11Y-008: o rótulo do botão principal já muda (nada de aria-pressed); o nome das opções do temporizador contém o texto visível; a oitava é um grupo
  // com valor anunciado; no limite o botão fica aria-disabled e MANTÉM o foco; o Play de "Outra nota" vem logo antes do cartão na ordem do foco.
  const a11y = await av(`(async () => {
    const pausa = () => new Promise((r) => setTimeout(r, 80));
    const painel = document.getElementById('painel-afinador');
    const principais = [...painel.querySelectorAll(':is(.grande, .tocar-nota)')];
    const nomes = [...painel.querySelectorAll('.segmentado input[aria-label]')].map((i) => ({ nome: i.getAttribute('aria-label').toLowerCase(), visivel: i.nextElementSibling.textContent.trim().toLowerCase() }));
    const mais = [...painel.querySelectorAll('.oitava button')].find((b) => /up|acima|arriba/i.test(b.getAttribute('aria-label')));
    let cliques = 0; mais.focus();
    while (mais.getAttribute('aria-disabled') !== 'true' && cliques < 12) { mais.click(); cliques++; await pausa(); }
    const textoNoLimite = painel.querySelector('.oitava output')?.textContent ?? '';
    const noLimite = { desabilitado: mais.getAttribute('aria-disabled'), nativo: mais.disabled, foco: document.activeElement === mais };
    const menos = [...painel.querySelectorAll('.oitava button')].find((b) => /down|abaixo|abajo/i.test(b.getAttribute('aria-label')));
    for (let i = 0; i < cliques; i++) { menos.click(); await pausa(); }
    const pilula = painel.querySelector('.tocar-nota'); const detalhes = painel.querySelector('details');
    return {
      semPressed: principais.length >= 2 && principais.every((b) => !b.hasAttribute('aria-pressed')),
      nomesContemVisivel: nomes.length > 0 && nomes.every((n) => n.nome.includes(n.visivel)),
      grupoOitava: painel.querySelector('.oitava [role="group"]')?.getAttribute('aria-label') ?? null,
      anunciada: /\\d/.test(textoNoLimite),
      noLimite,
      playAntesDoCartao: !!(pilula && detalhes && (pilula.compareDocumentPosition(detalhes) & Node.DOCUMENT_POSITION_FOLLOWING)),
    };
  })()`);
  confere(a11y.semPressed && a11y.nomesContemVisivel && !!a11y.grupoOitava && a11y.anunciada && a11y.noLimite.desabilitado === 'true' && !a11y.noLimite.nativo && a11y.noLimite.foco && a11y.playAntesDoCartao, `Afinador, acessibilidade: ${JSON.stringify(a11y)}`);
  await dormir(900);
  const lista = await av(`document.querySelector('#painel-afinador .freq').textContent.replace(/\\s+/g, ' ').trim()`);
  confere(/E♭5/.test(lista) && /622/.test(lista), `a tela mostra o nome e a frequência da nota: ${lista}`);

  // A pílula: o Play fica na linha do cartão, e fechar o cartão com a nota soando NÃO a para (o botão de parar está fora dele).
  await av(`document.querySelector('#painel-afinador details summary').click(); 1`);
  await dormir(900);
  const aposFechar = await av(`({ tocando: window.__bmTom.tocando, aberto: document.querySelector('#painel-afinador details').open, pressionado: document.querySelector('#painel-afinador .tocar-nota').getAttribute('data-ativo') })`);
  confere(aposFechar.tocando !== false && aposFechar.aberto === false && aposFechar.pressionado === "true", `fechar o cartão "Outra nota" com a nota soando não para o som (o Play da pílula segue à vista): ${JSON.stringify(aposFechar)}`);
  await av(`document.querySelector('#painel-afinador details summary').click(); 1`); // reabre para o resto do teste
  await dormir(300);
  await clicarGrande(1);
  await dormir(900);

  // Sair da aba para o som (e o áudio é devolvido).
  await av(`document.getElementById('aba-hinos').click(); 1`);
  await dormir(900); // a soltura da nota (0,1 s) e o fechamento do contexto
  const aposSair = await av(`({ tocando: window.__bmTom.tocando, pressionado: document.querySelectorAll('#painel-afinador :is(.grande, .tocar-nota)')[1].getAttribute('data-ativo'), contexto: window.__bmTom.analisador.context.state })`);
  confere(aposSair.tocando === false && aposSair.pressionado === "false" && aposSair.contexto === "closed", `sair da aba Afinador para o som e devolve o áudio (contexto fechado): ${JSON.stringify(aposSair)}`);
  const buscaFicou = await av(`document.querySelector('#painel-hinos input[type="search"]').value`);
  confere(buscaFicou === "998", `a busca da lista sobrevive à troca de aba: "${buscaFicou}"`);

  // Gravador (I-03): grava o microfone (o do teste é falso, do Chrome), ouve de volta e descarta; sair da aba com a gravação em curso para e devolve o microfone.
  await av(`document.getElementById('aba-gravador').click(); 1`);
  await dormir(400);
  const estadoGravador = () => av(`({ pressionado: document.getElementById('gravar').getAttribute('data-ativo'), audio: document.querySelectorAll('.gravacao-item').length > 0, itens: document.querySelectorAll('.gravacao-item').length, info: document.querySelector('.gravacao-item .info')?.textContent.replace(/\\s+/g, ' ').trim() ?? null, erro: !!document.querySelector('#painel-gravador .aviso.erro'), ativos: window.__microfones.filter((t) => t.readyState === 'live').length })`);
  // Depois de parar, a gravação leva um tempo para chegar à lista (o áudio é fechado, guardado no IndexedDB e a lista relida). Esperar um tempo fixo (900 ms)
  // falhava no runner lento do GitHub; aqui se espera ela APARECER (até 10 s), conferindo a cada 200 ms.
  // Depois do clique em Gravar, o estado só vira "gravando" quando o microfone abriu e o caminho do som (WASM/worklet do filtro) ligou; no runner lento isso leva segundos.
  // Contar o tempo mínimo da gravação a partir do clique deixava a gravação com menos de 1 s (0:00); aqui se espera o `data-ativo` do botão (posto depois do `recorder.start`).
  const esperarGravando = async (rotulo) => {
    let gravando = false;
    for (let fim = Date.now() + 20000; Date.now() < fim; ) {
      if ((await av(`document.getElementById('gravar').getAttribute('data-ativo')`)) === "true") {
        gravando = true;
        break;
      }
      await dormir(100);
    }
    const tela = gravando ? null : await av(`(document.getElementById('painel-gravador')?.innerText ?? '').replace(/\\s+/g, ' ').slice(0, 300)`);
    confere(gravando, `Gravador: a gravação começou em até 20 s (${rotulo})${tela ? ` — a tela mostrava: ${JSON.stringify(tela)}` : ""}`);
  };
  const esperarGravacao = async (quantas = 1) => {
    let apareceu = false;
    for (let fim = Date.now() + 10000; Date.now() < fim; ) {
      if ((await av(`document.querySelectorAll('.gravacao-item').length`)) >= quantas) {
        apareceu = true;
        break;
      }
      await dormir(200);
    }
    // O estouro da espera aparece como falha própria, para não ficar escondido atrás do "audio: false, itens: 0" da conferência seguinte.
    const motivo = apareceu ? null : await av(`(async () => ({ avisos: (window.__avisos ?? []).slice(-30), texto: (document.getElementById('painel-gravador')?.innerText ?? '').replace(/\\s+/g, ' ').slice(0, 300), alertas: [...document.querySelectorAll('#painel-gravador [role="alert"], #painel-gravador .aviso')].map((e) => e.textContent.trim().slice(0, 120)), audios: document.querySelectorAll('#painel-gravador audio').length, bancos: await Promise.race([indexedDB.databases().then((l) => l.map((d) => d.name + '@' + d.version), (e) => 'databases() falhou: ' + e), new Promise((r) => setTimeout(() => r('databases() sem resposta em 2 s'), 2000))]) }))()`);
    confere(apareceu, `Gravador: a gravação apareceu na lista em até 10 s (esperava ${quantas})${motivo ? ` — a tela mostrava: ${JSON.stringify(motivo)}` : ""}`);
    await dormir(150); // deixa o resto da linha (tempo, tamanho, formato) terminar de ser desenhado
  };
  // Apagar pede confirmação (dois toques): `apagarPrimeira` apaga a gravação do topo da lista; `limparLista` apaga todas.
  const apagarPrimeira = async () => {
    await av(`document.querySelector('.gravacao-item .apagar')?.click(); 1`);
    await dormir(150);
    await av(`document.querySelector('.gravacao-item .apagar')?.click(); 1`);
    await dormir(400);
  };
  const limparLista = async () => {
    await av(`document.getElementById('apagar-todas')?.click(); 1`);
    await dormir(150);
    await av(`document.getElementById('apagar-todas')?.click(); 1`);
    await dormir(500);
  };
  await limparLista(); // começa sem gravações de execuções anteriores (o armazenamento do Chrome do teste é novo, mas assim vale também em outra ordem)
  // O gancho que conta os microfones abertos e permite atrasar ou mudar o microfone do teste; recarregar a página o perde, então é reinstalado a cada recarga.
  const instalarGanchoDoMicrofone = () => av(`window.__microfones = []; const pedir = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async (c) => { window.__pedido = c; await new Promise((r) => setTimeout(r, window.__atrasoMic ?? 0)); let f = await pedir(c); if (window.__micMudo) { f.getTracks().forEach((t) => t.stop()); const ctx = new AudioContext(); f = ctx.createMediaStreamDestination().stream; } f.getTracks().forEach((t) => window.__microfones.push(t)); return f; }; 1`);
  await instalarGanchoDoMicrofone();
  // Afinador que ouve (I-32): "Ouvir" liga o microfone (o do teste é falso) e, sem fone (o teste não tem a ponte do Android), para o metrônomo; parar de ouvir não o religa.
  await av(`document.getElementById('aba-metronomo').click(); 1`);
  await dormir(300);
  await av(`document.getElementById('metronomo-iniciar').click(); 1`);
  // Espera por condição (nunca por tempo fixo): o microfone abre de forma assíncrona e, sob carga, demora mais que qualquer pausa escolhida a olho.
  const ate = async (expressao, limiteMs = 20000) => {
    for (const fim = Date.now() + limiteMs; Date.now() < fim; await dormir(100)) if (await av(expressao)) return true;
    return false;
  };
  await ate(`document.getElementById('metronomo-iniciar').getAttribute('data-ativo') === 'true'`);
  const metroAntesDeOuvir = await av(`document.getElementById('metronomo-iniciar').getAttribute('data-ativo')`);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(400);
  await av(`document.querySelector('#painel-afinador button.ouvir').click(); 1`);
  // O aviso "o metrônomo parou" só aparece DEPOIS de o microfone abrir (é quando o app para o metrônomo): ele marca o fim da abertura.
  await ate(`!!document.querySelector('#painel-afinador .aviso')`);
  const ouvindoAgora = await av(`({ ouvindo: document.querySelector('#painel-afinador button.ouvir').getAttribute('data-ativo'), microfones: window.__microfones.filter((t) => t.readyState === 'live').length, aviso: document.querySelector('#painel-afinador .aviso:not(.erro)')?.textContent.trim() ?? null, erro: !!document.querySelector('#painel-afinador .aviso.erro') })`);
  const cliquesAoOuvir = await av(`window.__cliques.length`);
  await dormir(1000);
  const cliquesDepois = await av(`window.__cliques.length`);
  confere(metroAntesDeOuvir === 'true' && ouvindoAgora.ouvindo === 'true' && ouvindoAgora.microfones === 1 && !ouvindoAgora.erro && !!ouvindoAgora.aviso && cliquesDepois === cliquesAoOuvir, `Afinador: "Ouvir" sem fone liga a escuta, para o metrônomo e avisa; nenhum clique novo (${cliquesAoOuvir} → ${cliquesDepois}): ${JSON.stringify({ metroAntesDeOuvir, ...ouvindoAgora })}`);
  await av(`document.getElementById('aba-metronomo').click(); 1`);
  await dormir(300);
  const metroParado = await av(`document.getElementById('metronomo-iniciar').getAttribute('data-ativo')`);
  confere(metroParado === 'false', `Afinador: o metrônomo aparece parado na aba dele depois de ouvir sem fone: ${metroParado}`);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(300);
  // Sair da aba já soltou o microfone; ouve de novo (agora sem metrônomo, então sem aviso) e desliga pelo botão.
  await av(`document.querySelector('#painel-afinador button.ouvir').click(); 1`);
  await ate(`window.__microfones.filter((t) => t.readyState === 'live').length === 1`);
  await av(`document.querySelector('#painel-afinador button.ouvir').click(); 1`); // desliga o "Ouvir"
  await ate(`window.__microfones.every((t) => t.readyState !== 'live') && document.querySelector('#painel-afinador button.ouvir').getAttribute('data-ativo') === 'false'`);
  const depoisDeOuvir = await av(`({ ouvindo: document.querySelector('#painel-afinador button.ouvir').getAttribute('data-ativo'), microfones: window.__microfones.filter((t) => t.readyState === 'live').length, aviso: !!document.querySelector('#painel-afinador .aviso:not(.erro)') })`);
  await av(`document.getElementById('aba-metronomo').click(); 1`);
  await dormir(300);
  depoisDeOuvir.metro = await av(`document.getElementById('metronomo-iniciar').getAttribute('data-ativo')`);
  confere(depoisDeOuvir.ouvindo === 'false' && depoisDeOuvir.microfones === 0 && !depoisDeOuvir.aviso && depoisDeOuvir.metro === 'false', `Afinador: parar de ouvir solta o microfone, some com o aviso e NÃO religa o metrônomo: ${JSON.stringify(depoisDeOuvir)}`);
  await av(`document.getElementById('aba-gravador').click(); 1`); // volta à aba do Gravador, onde o bloco seguinte começa
  await dormir(400);
  const g0 = await estadoGravador();
  confere(g0.pressionado === "false" && g0.audio === false && g0.erro === false, `Gravador: começa parado, sem gravação e sem erro: ${JSON.stringify(g0)}`);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(2300);
  const g1 = await estadoGravador();
  const pedido = await av(`window.__pedido`);
  confere(g1.pressionado === "true" && g1.ativos === 1 && pedido?.audio?.echoCancellation === false && pedido?.audio?.autoGainControl === false, `Gravador: ao gravar o microfone está ligado, sem os efeitos de voz: ${JSON.stringify({ g1, pedido })}`);
  await av(`document.getElementById('gravar').click(); 1`);
  await esperarGravacao();
  const g2 = await estadoGravador();
  confere(g2.pressionado === "false" && g2.audio === true && g2.ativos === 0 && /^0:0[1-3] · .+ · (webm|ogg|mp4)/.test(g2.info ?? ""), `Gravador: ao parar entrega a gravação (tempo, tamanho e formato) e devolve o microfone: ${JSON.stringify(g2)}`);
  await av(`document.querySelector('.gravacao-item .ouvir')?.click(); 1`);
  await dormir(500);
  const tocavel = await av(`(() => { const m = document.querySelector('.mini'); const t = m?.querySelector('.tempo')?.textContent.replace(/\\s+/g, ' ').trim() ?? null; return m ? { tempo: t, barra: !!document.querySelector('.gravacao-item .posicao input[type=range]'), tocando: /Pausar|Pause/.test(m.querySelector('.acao')?.getAttribute('aria-label') ?? ''), pular: m.querySelectorAll('.pular').length } : null; })()`);
  confere(tocavel && tocavel.tocando && tocavel.barra && /\/ 0:0[1-3]$/.test(tocavel.tempo ?? ''), `Gravador: "Ouvir" toca no miniplayer, com a barra no item e a duração certa (~2 s, e não infinita): ${JSON.stringify(tocavel)}`);
  confere(tocavel && tocavel.pular === 0, `I-18: numa gravação o miniplayer não tem os botões de pular parte: ${JSON.stringify(tocavel)}`);
  await apagarPrimeira();
  const g3 = await estadoGravador();
  confere(g3.audio === false, `Gravador: apagar (com confirmação) tira a gravação da lista: ${JSON.stringify(g3)}`);
  // Medidor de som: o microfone falso do Chrome apita; a barra do botão sobe com o som, o leitor de tela é avisado de que o som chegou e a barra
  // volta a zero ao parar. Com um microfone MUDO, depois de 3 s aparece o aviso "não estou ouvindo nenhum som".
  await av(`document.getElementById('gravar').click(); 1`);
  const niveis = [];
  for (let k = 0; k < 28; k++) {
    await dormir(100);
    niveis.push(await av(`Number(document.getElementById('gravar').dataset.nivel)`));
  }
  const barraLarga = await av(`(() => { const b = document.querySelector('#gravar .nivel'); return b ? b.getBoundingClientRect().width / document.getElementById('gravar').getBoundingClientRect().width : null; })()`);
  const picoNivel = Math.max(...niveis);
  const statusMedidor = await av(`document.querySelector('#painel-gravador [role="status"].so-leitor').textContent.trim()`);
  confere(picoNivel > 0.3 && barraLarga !== null && /receiving sound|recebendo som|recibiendo sonido/i.test(statusMedidor), `Gravador: a barra do botão sobe com o som do microfone (pico ${picoNivel.toFixed(2)}) e o leitor de tela é avisado de que o som chegou: ${JSON.stringify({ barraLarga, statusMedidor })}`);
  const avisoComSom = await av(`!!document.getElementById('sem-som')`);
  confere(avisoComSom === false, `Gravador: com som entrando não aparece o aviso de "sem som"`);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(800);
  const nivelParado = await av(`({ nivel: Number(document.getElementById('gravar').dataset.nivel), barra: !!document.querySelector('#gravar .nivel') })`);
  confere(nivelParado.nivel === 0 && nivelParado.barra === false, `Gravador: ao parar a barra do medidor some: ${JSON.stringify(nivelParado)}`);
  await av(`1`); await apagarPrimeira(); await av(`window.__micMudo = true; 1`);
  await dormir(300);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(1500);
  const semAvisoCedo = await av(`!!document.getElementById('sem-som')`);
  await dormir(2500);
  const avisoMudo = await av(`document.getElementById('sem-som')?.textContent.trim() ?? null`);
  confere(semAvisoCedo === false && /can't hear any sound|não estou ouvindo|no oigo/i.test(avisoMudo ?? ""), `Gravador: com o microfone mudo o aviso "sem som" só aparece depois de uns 3 s: ${JSON.stringify({ semAvisoCedo, avisoMudo })}`);
  await av(`document.getElementById('gravar').click(); window.__micMudo = false; 1`);
  await dormir(900);
  await apagarPrimeira();
  await dormir(300);
  // Sem medidor (sem AudioContext) a gravação segue igual e NÃO aparece o aviso de "sem som" (o nível seria sempre 0, o que não prova que não há som).
  await av(`window.__acOriginal = window.AudioContext; window.AudioContext = undefined; 1`);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(3800);
  const semMedidor = await av(`({ gravando: document.getElementById('gravar').getAttribute('data-ativo'), aviso: !!document.getElementById('sem-som'), barra: !!document.querySelector('#gravar .nivel') })`);
  confere(semMedidor.gravando === "true" && semMedidor.aviso === false, `Gravador: sem AudioContext grava igual e não mostra o aviso de "sem som": ${JSON.stringify(semMedidor)}`);
  await av(`document.getElementById('gravar').click(); window.AudioContext = window.__acOriginal; 1`);
  await dormir(900);
  await apagarPrimeira();
  await dormir(300);
  // Toque duplo em "Gravar" enquanto o microfone é pedido: o segundo toque é ignorado (dois pedidos juntos deixavam um microfone órfão aceso).
  await av(`window.__atrasoMic = 800; window.__microfones.length = 0; 1`);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(100);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(1500);
  const gd = await av(`({ pressionado: document.getElementById('gravar').getAttribute('data-ativo'), pedidos: window.__microfones.length, ativos: window.__microfones.filter((t) => t.readyState === 'live').length })`);
  confere(gd.pressionado === "true" && gd.pedidos === 1 && gd.ativos === 1, `Gravador: dois toques seguidos em Gravar pedem o microfone UMA vez e não deixam um órfão: ${JSON.stringify(gd)}`);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(900);
  const gd2 = await estadoGravador();
  confere(gd2.pressionado === "false" && gd2.ativos === 0 && gd2.audio === true, `Gravador: parar depois do toque duplo entrega a gravação e devolve o microfone: ${JSON.stringify(gd2)}`);
  // I-39: com gravações na lista, o Gravador só tem o "Selecionar" (largura toda da linha); o "Liberar espaço" mora em Ajustes. "Sair da seleção" fica à direita.
  const lote = await av(`(() => { const b = document.getElementById('selecionar'); const p = b?.parentElement.getBoundingClientRect(); const r = b?.getBoundingClientRect(); const livre = !!document.getElementById('liberar-espaco'); b?.click(); return { largura: !!b && Math.abs(r.width - p.width) < 2, livre, altura: r?.height }; })()`);
  await dormir(200);
  const sair = await av(`(() => { const b = document.getElementById('sair-selecao'); const p = document.getElementById('barra-lote').getBoundingClientRect(); const r = b?.getBoundingClientRect(); b?.click(); return { direita: !!b && p.right - r.right < 14, h: r?.height }; })()`);
  confere(lote.largura && !lote.livre && lote.altura >= 44 && sair.direita, `Gravador: "Selecionar" ocupa a linha toda, sem "Liberar espaço" (foi para Ajustes), e "Sair da seleção" fica à direita: ${JSON.stringify({ lote, sair })}`);
  await av(`window.__atrasoMic = 0; 1`);
  await apagarPrimeira();
  await dormir(300);
  // O diálogo de permissão do Android esconde a página enquanto o microfone ainda é pedido: isso NÃO pode cancelar o pedido (o bug do emulador, em que o
  // microfone permitido era jogado fora). Simula o pedido demorado (1 s) e a página escondida no meio dele.
  const esconder = (v) => av(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => ${v} }); document.dispatchEvent(new Event('visibilitychange')); 1`);
  await av(`window.__atrasoMic = 1000; 1`);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(300);
  await esconder(true);
  await dormir(200);
  await esconder(false);
  await dormir(1300);
  const g5 = await estadoGravador();
  confere(g5.pressionado === "true" && g5.ativos === 1, `Gravador: esconder a página enquanto o microfone é pedido não cancela o pedido (a gravação começa): ${JSON.stringify(g5)}`);
  await esconder(true); // agora com a gravação em curso: o app em segundo plano a para
  await dormir(1200);
  await esconder(false);
  const g6 = await estadoGravador();
  confere(g6.pressionado === "false" && g6.ativos === 0 && g6.audio === true, `Gravador: o app em segundo plano para a gravação em curso, devolve o microfone e guarda o gravado: ${JSON.stringify(g6)}`);
  await av(`window.__atrasoMic = 0; 1`);
  await apagarPrimeira();
  await dormir(300);
  // No Android o serviço em primeiro plano (microfone) assume a gravação: com a tela bloqueada (página escondida) ela SEGUE, e para pelo botão da
  // notificação. A ponte falsa registra as chamadas.
  await av(`window.__ponte = []; window.BmServico = { iniciar() {}, parar() {}, iniciarGravacao() { window.__ponte.push('ligar'); }, pararGravacao() { window.__ponte.push('desligar'); } }; 1`);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(600);
  await esconder(true);
  await dormir(1500);
  const g7 = await estadoGravador();
  confere(g7.pressionado === "true" && g7.ativos === 1, `Gravador: com o serviço do Android, a página escondida NÃO para a gravação: ${JSON.stringify(g7)}`);
  await av(`window.__bmGravacaoParadaPelaNotificacao && window.__bmGravacaoParadaPelaNotificacao(); 1`);
  await dormir(1200);
  await esconder(false);
  const g8 = await estadoGravador();
  const ponte8 = await av(`window.__ponte.join(',')`);
  confere(g8.pressionado === "false" && g8.ativos === 0 && g8.audio === true && ponte8 === "ligar,desligar", `Gravador: o botão Parar da notificação para, guarda e solta o serviço: ${JSON.stringify(g8)} / ${ponte8}`);
  // Parte 4 (I-20): COM o serviço do Android assumindo a gravação ela SEGUE ao trocar de aba, e o aviso "Gravando · Parar" aparece nas outras abas. Com fone, o metrônomo e a gravação
  // andam juntos; sem fone, ligar o metrônomo para a gravação (o clique do alto-falante entraria nela), que é guardada.
  await av(`window.__fone = true; window.BmServico.temFone = () => window.__fone; 1`);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(700);
  await av(`document.getElementById('aba-metronomo').click(); 1`);
  await dormir(500);
  const gA = await av(`({ pressionado: document.getElementById('gravar').getAttribute('data-ativo'), ativos: window.__microfones.filter((t) => t.readyState === 'live').length, aviso: !!document.getElementById('gravando-aviso'), texto: document.getElementById('gravando-aviso')?.textContent.replace(/\\s+/g, ' ').trim() ?? null })`);
  confere(gA.pressionado === 'true' && gA.ativos === 1 && gA.aviso, `Gravador: trocar para outra aba NÃO para a gravação protegida pelo serviço, e o aviso "Gravando · Parar" aparece: ${JSON.stringify(gA)}`);
  // I-49: o botão de troca rápida não pode cobrir a faixa "Gravando · Parar" (que rola com a página, no alto). Com a posição "alta" (a que cairia por baixo dela) e a gravação em curso, os
  // retângulos do botão e da faixa não se sobrepõem em 320, 360 e 412 px de largura; a preferência guardada continua "alta" (o desvio é só da posição mostrada).
  const posicaoAntes = await av(`localStorage.getItem('troca.posicao')`); // restaurada no fim do bloco
  await av(`document.querySelector('a[href="/ajustes"]').click(); 1`);
  await dormir(600);
  await av(`document.querySelector('input[name="troca-altura"][value="alta"]').click(); 1`);
  await dormir(200);
  await av(`history.back(); 1`);
  await dormir(700);
  const retangulos = () => av(`(() => { const f = document.getElementById('gravando-aviso')?.getBoundingClientRect(); const t = document.querySelector('.troca'); const b = t?.getBoundingClientRect(); const s = t?.querySelector('button')?.getBoundingClientRect();
    return { faixa: !!f, troca: !!b, escondido: !!t?.classList.contains('escondido'), alvo: s ? Math.round(Math.min(s.width, s.height)) : 0, guardado: localStorage.getItem('troca.posicao'),
      desviado: !!f && !!b && b.top >= f.bottom, transicao: t ? getComputedStyle(t).transitionProperty : '',
      sobrepoe: !!f && !!b && b.left < f.right && b.right > f.left && b.top < f.bottom && b.bottom > f.top, dentro: !!b && b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth }; })()`);
  for (const [largura, altura] of [[320, 640], [360, 800], [412, 915]]) {
    await enviar("Emulation.setDeviceMetricsOverride", { width: largura, height: altura, deviceScaleFactor: 1, mobile: true });
    await dormir(700);
    const r = await retangulos();
    confere(r.faixa && r.troca && !r.escondido && !r.sobrepoe && r.dentro && r.alvo >= 44 && /"altura":"alta"/.test(r.guardado), `I-49: com a faixa "Gravando" à vista em ${largura} px, o botão de troca rápida não a cobre, cabe na tela e mantém 44 px: ${JSON.stringify(r)}`);
  }
  // Celular deitado (915x412, ~57 rem): a faixa fica na coluna central e o botão na borda, então não se cruzam e o botão NÃO é empurrado para baixo da faixa.
  await enviar("Emulation.setDeviceMetricsOverride", { width: 915, height: 412, deviceScaleFactor: 1, mobile: true });
  await dormir(700);
  const trocaDeitada = await retangulos();
  confere(trocaDeitada.faixa && trocaDeitada.troca && !trocaDeitada.sobrepoe && !trocaDeitada.desviado && trocaDeitada.dentro, `I-49: deitado (915 px) o botão não se cruza com a faixa e não é desviado à toa: ${JSON.stringify(trocaDeitada)}`);
  // Ao rolar com a faixa à vista o botão a segue sem animar left e top (senão a faixa passaria por cima dele durante os 180 ms da transição).
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(700);
  await av(`window.scrollTo(0, 20); 1`);
  await dormir(80);
  const rolado = await retangulos();
  confere(rolado.troca && !rolado.sobrepoe && !/\b(top|left|all)\b/.test(rolado.transicao), `I-49: com a faixa à vista o botão não anima top e left ao rolar: ${JSON.stringify(rolado)}`);
  await av(`window.scrollTo(0, 0); 1`);
  await dormir(200);
  await av(`document.querySelector('a[href="/ajustes"]').click(); 1`);
  await dormir(600);
  await av(`document.querySelector('input[name="troca-altura"][value="baixa"]').click(); 1`);
  await dormir(200);
  await av(`history.back(); 1`);
  await dormir(700);
  // O valor volta em base64 (nada do que foi lido entra como código na expressão).
  await av(posicaoAntes === null ? `localStorage.removeItem('troca.posicao'); 1` : `localStorage.setItem('troca.posicao', atob('${Buffer.from(posicaoAntes, 'utf8').toString('base64')}')); 1`);
  await av(`document.getElementById('metronomo-iniciar').click(); 1`);
  await dormir(900);
  const gB = await av(`({ pressionado: document.getElementById('gravar').getAttribute('data-ativo'), ativos: window.__microfones.filter((t) => t.readyState === 'live').length, metro: document.getElementById('metronomo-iniciar').getAttribute('data-ativo') })`);
  confere(gB.pressionado === 'true' && gB.ativos === 1 && gB.metro === 'true', `Com fone: o metrônomo e a gravação andam juntos: ${JSON.stringify(gB)}`);
  await av(`document.querySelector('#gravando-aviso button').click(); 1`);
  await dormir(1500);
  await av(`document.getElementById('metronomo-iniciar').click(); 1`); // para o metrônomo
  await dormir(200);
  await av(`document.getElementById('aba-gravador').click(); 1`);
  await dormir(500);
  const gC = await estadoGravador();
  const avisoSumiu = await av(`!document.getElementById('gravando-aviso')`);
  confere(gC.pressionado === 'false' && gC.ativos === 0 && gC.audio === true && avisoSumiu, `O Parar do aviso para a gravação, guarda o gravado, devolve o microfone e o aviso some: ${JSON.stringify(gC)}`);
  await apagarPrimeira();
  await dormir(300);
  const itensAntesDoHino = (await estadoGravador()).itens; // a lista traz sobras de testes anteriores: o que se confere é UMA gravação a mais
  // GRV-001: COM o serviço do Android assumindo a gravação, abrir um hino NÃO a para. Na aba Ouvir o botão de gravar já é o "parar gravação", então a faixa "Gravando · Parar" não aparece;
  // nas abas Letra e Partitura ela aparece, e o Parar dela guarda a gravação. O Parar do hino (aba Ouvir) para a música e a gravação juntas.
  const abrirHinoGravando = async () => {
    await av(`window.__ponte = []; document.getElementById('gravar').click(); 1`);
    await dormir(700);
    await av(`document.getElementById('aba-hinos').click(); 1`);
    // A lista dos hinos ainda traz a busca de um teste anterior (998): busca o 999, que tem áudio (aba Ouvir).
    await av(`(() => { const i = document.querySelector('#painel-hinos input[type="search"]'); i.value = '999'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.querySelector('#painel-hinos a[href="/hino/999"]')`)); ) await dormir(250);
    await av(`document.querySelector('#painel-hinos a[href="/hino/999"]')?.click(); 1`);
    for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`location.pathname.startsWith('/hino/')`)); ) await dormir(250);
    await dormir(1200);
  };
  const voltarAoGravador = async () => {
    await av(`document.querySelector('button.voltar').click(); 1`);
    for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-gravador')`)); ) await dormir(250);
    await av(`document.getElementById('aba-gravador').click(); 1`);
  };
  const lerHino = () => av(`({ caminho: location.pathname, ouvir: !!document.getElementById('aba-ouvir'), aviso: !!document.getElementById('gravando-aviso'), ativos: window.__microfones.filter((t) => t.readyState === 'live').length, ponte: window.__ponte.join(',') })`);
  // (a) Parar do hino, na aba Ouvir: a faixa não existe; música e gravação param juntas.
  await abrirHinoGravando();
  const hinoGravando = await lerHino();
  confere(hinoGravando.caminho.startsWith('/hino/') && hinoGravando.ouvir && !hinoGravando.aviso && hinoGravando.ativos === 1 && hinoGravando.ponte === 'ligar', `Gravador: abrir um hino com o serviço do Android NÃO para a gravação, e a faixa "Gravando · Parar" NÃO aparece na aba Ouvir: ${JSON.stringify(hinoGravando)}`);
  await av(`document.getElementById('aba-ouvir').click(); document.querySelector('#painel-ouvir button.tocar').click(); 1`);
  for (let fim = Date.now() + 10000; Date.now() < fim && !(await av(`!!document.querySelector('#painel-ouvir button.parar')`)); ) await dormir(100);
  await dormir(500);
  // I-16: o laço não é oferecido durante a gravação: com o hino tocando e a gravação em curso, o botão de marcar não existe.
  const lacoGravando = await av(`({ botao: !!document.querySelector('#painel-ouvir .laco'), tocando: !!document.querySelector('#painel-ouvir button.parar') })`);
  confere(lacoGravando.tocando && !lacoGravando.botao, `I-16: gravando com o hino, o botão do laço não existe: ${JSON.stringify(lacoGravando)}`);
  await av(`document.querySelector('#painel-ouvir button.parar').click(); 1`);
  await dormir(1500);
  const hinoParado = await av(`({ parar: !!document.querySelector('#painel-ouvir button.parar'), aviso: !!document.getElementById('gravando-aviso'), ativos: window.__microfones.filter((t) => t.readyState === 'live').length, ponte: window.__ponte.join(',') })`);
  confere(!hinoParado.parar && !hinoParado.aviso && hinoParado.ativos === 0 && hinoParado.ponte === 'ligar,desligar', `O Parar do hino para a música e a gravação juntas, devolve o microfone e solta o serviço: ${JSON.stringify(hinoParado)}`);
  await voltarAoGravador();
  await esperarGravacao(itensAntesDoHino + 1);
  const hinoGuardada = await estadoGravador();
  confere(hinoGuardada.itens === itensAntesDoHino + 1 && hinoGuardada.ativos === 0, `A gravação parada pelo Parar do hino foi guardada UMA vez e está na lista (antes: ${itensAntesDoHino}): ${JSON.stringify(hinoGuardada)}`);
  await apagarPrimeira();
  await dormir(300);
  // (b) Na aba Letra a faixa existe, e o Parar dela guarda a gravação.
  await abrirHinoGravando();
  await av(`document.getElementById('aba-letra').click(); 1`);
  await dormir(300);
  const hinoLetra = await lerHino();
  confere(hinoLetra.aviso && hinoLetra.ativos === 1 && hinoLetra.ponte === 'ligar', `Na aba Letra a faixa "Gravando · Parar" aparece: ${JSON.stringify(hinoLetra)}`);
  await av(`document.querySelector('#gravando-aviso button').click(); 1`);
  await dormir(1500);
  const letraParada = await lerHino();
  confere(!letraParada.aviso && letraParada.ativos === 0 && letraParada.ponte === 'ligar,desligar', `O Parar da faixa na aba Letra para a gravação, devolve o microfone, solta o serviço e a faixa some: ${JSON.stringify(letraParada)}`);
  await voltarAoGravador();
  await esperarGravacao(itensAntesDoHino + 1);
  const letraGuardada = await estadoGravador();
  confere(letraGuardada.itens === itensAntesDoHino + 1 && letraGuardada.ativos === 0, `A gravação parada na faixa da aba Letra foi guardada UMA vez (antes: ${itensAntesDoHino}): ${JSON.stringify(letraGuardada)}`);
  await apagarPrimeira();
  await dormir(300);
  // Sem fone: ligar o metrônomo para a gravação, que é guardada.
  await av(`window.__fone = false; document.getElementById('gravar').click(); 1`);
  await dormir(700);
  await av(`document.getElementById('aba-metronomo').click(); 1`);
  await dormir(400);
  await av(`document.getElementById('metronomo-iniciar').click(); 1`);
  await dormir(1500);
  await av(`document.getElementById('aba-gravador').click(); 1`);
  await dormir(500);
  const gD = await estadoGravador();
  const metroD = await av(`document.getElementById('metronomo-iniciar').getAttribute('data-ativo')`);
  confere(gD.pressionado === 'false' && gD.ativos === 0 && gD.audio === true && metroD === 'true', `Sem fone: ligar o metrônomo para a gravação (guardada) e o clique segue: ${JSON.stringify(gD)} metrônomo=${metroD}`);
  await av(`document.getElementById('aba-metronomo').click(); 1`);
  await dormir(200);
  await av(`document.getElementById('metronomo-iniciar').click(); 1`);
  await dormir(200);
  await av(`document.getElementById('aba-gravador').click(); 1`);
  await dormir(300);
  await apagarPrimeira();
  await dormir(300);
  await av(`delete window.BmServico; 1`);
  // O serviço do Android recusa DEPOIS de a ponte ter dito que assumiu: a proteção cai e, com a página escondida, a gravação para e é guardada.
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(600);
  await esconder(true);
  await dormir(500);
  await av(`window.__bmServicoDeGravacaoFalhou && window.__bmServicoDeGravacaoFalhou(); 1`);
  await dormir(1200);
  await esconder(false);
  const g9 = await estadoGravador();
  confere(g9.pressionado === "false" && g9.ativos === 0 && g9.audio === true, `Gravador: se o serviço do Android falha com a página escondida, a gravação para e é guardada: ${JSON.stringify(g9)}`);
  await av(`window.__atrasoMic = 0; 1`);
  await apagarPrimeira();
  await dormir(300);
  await av(`window.__atrasoMic = 0; 1`);
  await apagarPrimeira();
  await dormir(300);
  // Sair da aba com a gravação em curso: para, devolve o microfone e a gravação feita até ali fica.
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(1500);
  await av(`document.getElementById('aba-hinos').click(); 1`);
  await dormir(1200);
  await av(`document.getElementById('aba-gravador').click(); 1`);
  await dormir(400);
  const g4 = await estadoGravador();
  confere(g4.pressionado === "false" && g4.ativos === 0 && g4.audio === true, `Gravador: sair da aba com a gravação em curso a para, devolve o microfone e guarda o que foi gravado: ${JSON.stringify(g4)}`);
  await apagarPrimeira();
  await av(`document.getElementById('aba-hinos').click(); 1`);
  await dormir(300);

  // Lista de gravações guardadas: a gravação é guardada sozinha ao parar, aparece no topo com o resumo (quantidade e espaço), sobrevive a recarregar o app,
  // apagar pede confirmação, e a lista pagina (10 por vez) quando o fim chega perto da tela.
  const abrirGravador = async () => {
    await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
    for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-gravador')`)); ) await dormir(250);
    await dormir(500);
    await av(`document.getElementById('aba-gravador').click(); 1`);
    await dormir(700);
    await instalarGanchoDoMicrofone();
  };
  await av(`document.getElementById('aba-gravador').click(); 1`);
  await dormir(400);
  await av(`document.getElementById('gravar').click(); 1`);
  await dormir(1800);
  await av(`document.getElementById('gravar').click(); 1`);
  await esperarGravacao();
  const guardada = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, nome: document.querySelector('.gravacao-item .nome')?.textContent.trim(), resumo: document.getElementById('resumo-gravacoes')?.textContent.replace(/\\s+/g, ' ').trim() ?? null, vazio: !!document.getElementById('lista-vazia') })`);
  confere(guardada.itens === 1 && /^(Recording|Gravação|Grabación) \d\d\/\d\d.*\d\d:\d\d$/.test(guardada.nome ?? "") && /^1 (recording|gravação|grabación) · .*KB/.test(guardada.resumo ?? "") && guardada.vazio === false, `Gravador: ao parar a gravação é guardada no topo da lista, com nome de data e hora e o resumo (quantidade e espaço): ${JSON.stringify(guardada)}`);
  await abrirGravador(); // recarrega o app
  const depoisDeRecarregar = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, resumo: document.getElementById('resumo-gravacoes')?.textContent.replace(/\\s+/g, ' ').trim() ?? null })`);
  confere(depoisDeRecarregar.itens === 1 && /^1 /.test(depoisDeRecarregar.resumo ?? ""), `Gravador: a gravação guardada sobrevive a recarregar o app: ${JSON.stringify(depoisDeRecarregar)}`);
  await av(`document.querySelector('.gravacao-item .apagar')?.click(); 1`);
  await dormir(200);
  const pedeConfirmar = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, texto: (document.querySelector('.gravacao-item .apagar')?.textContent.trim() ?? null), rotulo: document.querySelector('.gravacao-item .apagar')?.getAttribute('aria-label') ?? '', confirmando: !!document.querySelector('.gravacao-item .apagar.confirmando') })`);
  confere(pedeConfirmar.itens === 1 && pedeConfirmar.confirmando && pedeConfirmar.texto === '' && /Really delete|Apagar mesmo|Borrar de verdad/.test(pedeConfirmar.rotulo), `Gravador: o primeiro toque em Apagar só pede confirmação (nada some): ${JSON.stringify(pedeConfirmar)}`);
  await dormir(4300); // sem o segundo toque o botão volta
  const voltou = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, texto: (document.querySelector('.gravacao-item .apagar')?.textContent.trim() ?? null), nome: (document.querySelector('.gravacao-item .apagar')?.getAttribute('aria-label') ?? null) })`);
  confere(voltou.itens === 1 && voltou.texto === '' && /^(Delete|Apagar|Borrar):/.test(voltou.nome ?? ''), `Gravador: sem o segundo toque a confirmação some (o botão volta a ser só o ícone, com o nome no aria-label) e a gravação fica: ${JSON.stringify(voltou)}`);
  await apagarPrimeira();
  const apagou = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, resumo: !!document.getElementById('resumo-gravacoes'), vazio: !!document.getElementById('lista-vazia') })`);
  confere(apagou.itens === 0 && apagou.resumo === false && apagou.vazio === true, `Gravador: confirmando, a gravação é apagada e a lista volta ao estado vazio: ${JSON.stringify(apagou)}`);

  // Ouvir uma gravação de verdade: o primeiro "Ouvir" toca e NÃO se pausa sozinho (o aviso à lista vem antes do play); tocar um item com uma gravação em andamento a
  // PARA (o alto-falante entraria nela); gravar para o item que tocava.
  await av(`document.getElementById('gravar').click(); 1`);
  await esperarGravando("Ouvir");
  await dormir(1800);
  const antesDeParar = await av(`document.querySelectorAll('.gravacao-item').length`);
  await av(`document.getElementById('gravar').click(); 1`);
  await esperarGravacao(antesDeParar + 1);
  await av(`document.querySelector('.gravacao-item .ouvir')?.click(); 1`);
  await dormir(900);
  const tocaDeVerdade = await av(`(() => { const m = document.querySelector('.mini'); return m ? { tocando: /Pausar|Pause/.test(m.querySelector('.acao')?.getAttribute('aria-label') ?? ''), item: !!document.querySelector('.gravacao-item .posicao') } : null; })()`);
  confere(tocaDeVerdade && tocaDeVerdade.tocando === true && tocaDeVerdade.item === true, `Gravador: o primeiro "Ouvir" toca (miniplayer e barra no item) e não se pausa sozinho: ${JSON.stringify(tocaDeVerdade)}`);
  await av(`document.getElementById('gravar').click(); 1`); // grava de novo: a gravação que tocava para
  await dormir(500);
  const gravaParaOItem = await av(`({ gravando: document.getElementById('gravar').getAttribute('data-ativo'), miniplayer: !!document.querySelector('.mini') })`);
  confere(gravaParaOItem.gravando === "true" && gravaParaOItem.miniplayer === false, `Gravador: gravar para a gravação da lista que estava tocando e tira o miniplayer: ${JSON.stringify(gravaParaOItem)}`);
  await av(`document.querySelector('.gravacao-item .ouvir')?.click(); 1`); // tocar um item com a gravação em andamento
  await dormir(1500);
  const itemParaAGravacao = await estadoGravador();
  confere(itemParaAGravacao.pressionado === "false" && itemParaAGravacao.itens === 2 && itemParaAGravacao.ativos === 0, `Gravador: tocar uma gravação da lista com outra em andamento a para, guarda o gravado e devolve o microfone: ${JSON.stringify(itemParaAGravacao)}`);
  await limparLista();

  // Paginação e busca (I-39): 25 gravações semeadas direto no armazenamento (o mesmo formato do app, três delas com contexto: hino 10, hino 100 e metrônomo); a lista mostra 20 e o botão "Mostrar mais" traz as outras.
  await av(`new Promise((ok, falha) => {
    const r = indexedDB.open('bm-gravacoes');
    r.onupgradeneeded = () => { const b = r.result; b.createObjectStore('meta', { keyPath: 'id' }).createIndex('porData', ['criadaEm', 'id']); b.createObjectStore('blobs'); };
    r.onerror = () => falha(r.error);
    r.onsuccess = () => {
      const b = r.result; const t = b.transaction(['meta', 'blobs'], 'readwrite'); const agora = Date.now();
      const hinoCtx = (numero) => ({ v: 1, fone: true, origem: 'hino', hino: { numero, titulo: 'Hino fictício', transposicao: 0, andamento: 60, parte: 'tudo', vozes: [{ nome: 'Soprano', tocando: true }] } }); const metroCtx = { v: 1, fone: true, origem: 'metronomo', metronomo: { bpm: 65, cliques: 4, familia: 'simples', tempos: 4 } };
      for (let i = 0; i < 25; i++) { const id = 'semente-' + String(i).padStart(2, '0'); const contexto = i === 3 ? hinoCtx(10) : i === 7 ? hinoCtx(100) : i === 11 ? metroCtx : null; t.objectStore('meta').put({ id, criadaEm: agora - i * 60000, segundos: 5 + i, tipo: 'audio/webm;codecs=opus', bytes: 1000, ...(contexto ? { contexto } : {}) }); t.objectStore('blobs').put(new Blob([new Uint8Array(1000)], { type: 'audio/webm' }), id); }
      t.oncomplete = () => { b.close(); ok(1); }; t.onerror = () => falha(t.error);
    };
  })`);
  await abrirGravador();
  const contar = () => av(`({ itens: document.querySelectorAll('.gravacao-item').length, mais: !!document.getElementById('mostrar-mais'), contador: document.getElementById('contador-gravacoes')?.textContent.trim() ?? null, resumo: document.getElementById('resumo-gravacoes')?.textContent.replace(/\\s+/g, ' ').trim() ?? null })`);
  const pag1 = await contar();
  confere(pag1.itens === 20 && pag1.mais === true && /20/.test(pag1.contador ?? "") && /25/.test(pag1.contador ?? "") && /^25 /.test(pag1.resumo ?? ""), `Gravador: a lista começa com 20 de 25 gravações, com o contador e o botão "Mostrar mais", e o resumo diz 25: ${JSON.stringify(pag1)}`);
  // Não há mais o interruptor ".webm | .weba": o áudio em WebM é convertido para Ogg ao enviar.
  confere((await av(`document.querySelectorAll('.gravacao-item .formato').length`)) === 0, "Gravador: a gravação não tem mais o interruptor .webm | .weba");
  const titulosDeGrupo = await av(`[...document.querySelectorAll('.titulo-grupo')].map((e) => e.textContent.trim())`);
  confere(titulosDeGrupo.length >= 1 && titulosDeGrupo.length <= 2 && /Today|Hoy|Hoje|Yesterday|Ayer|Ontem/.test(titulosDeGrupo[0] ?? ""), `Gravador: a lista tem cabeçalhos de dia (h3): ${JSON.stringify(titulosDeGrupo)}`);
  const ordem = await av(`[...document.querySelectorAll('.gravacao-item')].map((e) => e.dataset.id).slice(0, 3)`);
  confere(JSON.stringify(ordem) === JSON.stringify(["semente-00", "semente-01", "semente-02"]), `Gravador: da mais nova para a mais antiga: ${JSON.stringify(ordem)}`);
  await av(`document.getElementById('mostrar-mais').click(); 1`);
  await dormir(500);
  const pag2 = await contar();
  const foco = await av(`document.activeElement?.closest('.gravacao-item')?.dataset.id ?? null`);
  confere(pag2.itens === 25 && pag2.mais === false && foco === "semente-20", `Gravador: "Mostrar mais" traz as 5 que faltam (25), o botão some e o foco vai ao primeiro item novo (semente-20): ${JSON.stringify({ ...pag2, foco })}`);
  const unicas = await av(`new Set([...document.querySelectorAll('.gravacao-item')].map((e) => e.dataset.id)).size`);
  confere(unicas === 25, `Gravador: nenhuma gravação repetida nem pulada (25 únicas): ${unicas}`);
  // Os filtros no título: três à mão (Todas, Favoritas, Com hino) e o chevron que abre a busca e o "Com metrônomo". Começa fechado; fechado com busca ligada, o chevron ganha o ponto.
  const estadoFiltros = () => av(`(() => { const b = document.getElementById('mais-filtros'); return { aberto: b?.getAttribute('aria-expanded'), rapidos: [...document.querySelectorAll('#filtro-gravacoes .linha-filtros label')].map((l) => l.textContent.trim()), busca: !!document.getElementById('buscar-gravacoes'), metronomo: !!document.querySelector('#filtro-gravacoes input[value="metronomo"]'), ponto: b?.classList.contains('escondido') ?? null, nome: b?.textContent.replace(/\\s+/g, ' ').trim() ?? null, semAriaLabel: !b?.hasAttribute('aria-label'), controla: b?.getAttribute('aria-controls') ?? null, linhas: new Set([...document.querySelectorAll('#filtro-gravacoes .linha-filtros > *')].map((e) => Math.round(e.getBoundingClientRect().top))).size }; })()`);
  const filtrosFechados = await estadoFiltros();
  confere(filtrosFechados.aberto === "false" && JSON.stringify(filtrosFechados.rapidos) === JSON.stringify(["All", "Favorites", "With hymn"]) && !filtrosFechados.busca && !filtrosFechados.metronomo && filtrosFechados.ponto === false && filtrosFechados.linhas === 1, `Gravador: os filtros começam fechados: três à mão e o chevron, numa linha, sem busca nem "Com metrônomo" à vista: ${JSON.stringify(filtrosFechados)}`);
  await av(`document.getElementById('mais-filtros').click(); 1`);
  await dormir(300);
  const filtrosAbertosAgora = await estadoFiltros();
  const focoNaBusca = await av(`document.activeElement?.id`);
  confere(filtrosAbertosAgora.aberto === "true" && filtrosAbertosAgora.busca && filtrosAbertosAgora.metronomo && focoNaBusca === "buscar-gravacoes" && filtrosAbertosAgora.controla === "painel-filtros", `Gravador: o chevron abre a busca e o "Com metrônomo" e leva o foco à busca: ${JSON.stringify({ ...filtrosAbertosAgora, focoNaBusca })}`);
  // Busca e filtros (a lista toda está na memória): número de hino, origem, sem resultado e limpar.
  // O texto vai em hexadecimal (só 0-9 e a-f) e é decodificado na página: nada de montar código com um valor escapado à mão.
  const digitar = (v) => av(`(() => { const i = document.getElementById('buscar-gravacoes'); i.value = new TextDecoder().decode(Uint8Array.from('${Buffer.from(v, 'utf8').toString('hex')}'.match(/../g) ?? [], (h) => parseInt(h, 16))); i.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
  const ids = () => av(`[...document.querySelectorAll('.gravacao-item')].map((e) => e.dataset.id)`);
  await digitar("10");
  await dormir(300);
  confere(JSON.stringify(await ids()) === JSON.stringify(["semente-03"]), `Gravador: buscar 10 acha só o hino 10 (e não o 100 nem a data): ${JSON.stringify(await ids())}`);
  // Fechar o painel com a busca ligada: a lista segue filtrada e o chevron ganha o ponto (e o aviso para o leitor de tela); abrir de novo mostra a busca como estava.
  await av(`document.getElementById('mais-filtros').click(); 1`);
  await dormir(300);
  const comPonto = await estadoFiltros();
  const aindaFiltrada = JSON.stringify(await ids()) === JSON.stringify(["semente-03"]);
  const avisoDoPonto = comPonto.nome;
  confere(comPonto.aberto === "false" && !comPonto.busca && comPonto.ponto === true && aindaFiltrada && comPonto.semAriaLabel && /Search and more filters — A filter is active and hidden/.test(avisoDoPonto ?? "") && comPonto.controla === null, `Gravador: fechado com busca ligada, a lista segue filtrada e o chevron ganha o ponto e o aviso: ${JSON.stringify({ ...comPonto, aindaFiltrada, avisoDoPonto })}`);
  await av(`document.getElementById('mais-filtros').click(); 1`);
  await dormir(300);
  confere((await av(`document.getElementById('buscar-gravacoes')?.value`)) === "10", "Gravador: abrir o painel de novo mostra a busca como estava (10)");
  await digitar("hino 100");
  await dormir(300);
  confere(JSON.stringify(await ids()) === JSON.stringify(["semente-07"]), `Gravador: buscar "hino 100" acha só o hino 100: ${JSON.stringify(await ids())}`);
  await digitar("zzzz");
  await dormir(300);
  const vazio = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, aviso: !!document.getElementById('sem-resultado'), limpar: !!document.getElementById('limpar-filtros') })`);
  confere(vazio.itens === 0 && vazio.aviso && vazio.limpar, `Gravador: busca sem resultado mostra o aviso e "Limpar filtros": ${JSON.stringify(vazio)}`);
  await av(`document.getElementById('limpar-filtros').click(); 1`);
  await dormir(300);
  const limpo = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, busca: document.getElementById('buscar-gravacoes').value, todas: document.querySelector('#filtro-gravacoes input[value="todas"]').checked })`);
  confere(limpo.itens === 20 && limpo.busca === "" && limpo.todas === true, `Gravador: "Limpar filtros" volta à lista de 20 sem busca: ${JSON.stringify(limpo)}`);
  await av(`document.querySelector('#filtro-gravacoes input[value="hino"]').click(); 1`);
  await dormir(300);
  confere(JSON.stringify(await ids()) === JSON.stringify(["semente-03", "semente-07"]), `Gravador: o filtro "Com hino" mostra só as duas com hino: ${JSON.stringify(await ids())}`);
  await av(`document.querySelector('#filtro-gravacoes input[value="metronomo"]').click(); 1`);
  await dormir(300);
  confere(JSON.stringify(await ids()) === JSON.stringify(["semente-11"]), `Gravador: o filtro "Com metrônomo" mostra só a do metrônomo: ${JSON.stringify(await ids())}`);
  await av(`document.querySelector('#filtro-gravacoes input[value="todas"]').click(); 1`);
  await dormir(300);
  // O contexto no card: o resumo de uma linha e, ao abrir, as linhas completas (as mesmas do texto enviado).
  const ctx = await av(`(() => { const it = document.querySelector('.gravacao-item[data-id="semente-03"]'); const b = it?.querySelector('button.resumo-contexto'); if (!b) return null; const antes = b.getAttribute('aria-expanded'); b.click(); return { antes, resumo: b.textContent.replace(/\\s+/g, ' ').trim() }; })()`);
  await dormir(200);
  const caixaCtx = await av(`(() => { const it = document.querySelector('.gravacao-item[data-id="semente-03"]'); const pre = it.querySelector('.caixa-contexto pre'); const cp = it.querySelector('.caixa-contexto .copiar'); return { texto: pre?.textContent ?? '', linhas: (pre?.textContent ?? '').split('\\n').length, botao: cp ? Math.round(cp.getBoundingClientRect().height) : 0, rotulo: cp?.getAttribute('aria-label') ?? '' }; })()`);
  confere(ctx !== null && ctx.antes === "false" && /10/.test(ctx.resumo) && caixaCtx.linhas >= 4 && /^\*.+\*\n- [^:]+: .*10/.test(caixaCtx.texto) && caixaCtx.botao >= 44 && caixaCtx.rotulo !== "", `Gravador: o card com contexto mostra o resumo e, aberto, a caixa com o Markdown do envio e o botão de copiar: ${JSON.stringify({ ctx, caixaCtx })}`);
  // Aberto, o resumo fica na MESMA linha dos dados (e só a caixaCtx desce), a 22,5 rem (360 px) com a fonte normal e a 1,3x.
  for (const [rotuloFonte, fonte] of [["normal", "100%"], ["1,3x", "130%"]]) {
    await enviar("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
    await av(`document.documentElement.style.fontSize = '${fonte}'; 1`);
    await dormir(300);
    const medir = `(() => { const it = document.querySelector('.gravacao-item[data-id="semente-03"]'); const r = (q) => it.querySelector(q).getBoundingClientRect(); const s = r('button.resumo-contexto'); const i = r('.info'); const c = it.querySelector('.caixa-contexto')?.getBoundingClientRect(); return { dy: Math.round(s.top - i.top), sDireita: Math.round(s.right), cBaixo: c ? c.top >= s.bottom - 1 : null, cLargura: c ? Math.round(c.width) : 0, itLargura: Math.round(it.getBoundingClientRect().width), estoura: document.documentElement.scrollWidth > document.documentElement.clientWidth }; })()`;
    const alternar = () => av(`document.querySelector('.gravacao-item[data-id="semente-03"] button.resumo-contexto').click(); 1`);
    const aberto = await av(medir);
    await alternar();
    await dormir(200);
    const fechado = await av(medir);
    await alternar();
    await dormir(200);
    // Mesmo deslocamento do resumo em relação aos dados com o painel aberto e fechado (se os dados cabem lado a lado fechado, cabem aberto), e a caixa embaixo, em largura total.
    confere(aberto.dy === fechado.dy && aberto.sDireita === fechado.sDireita && aberto.cBaixo === true && aberto.cLargura > aberto.itLargura * 0.8 && !aberto.estoura, `Gravador: com o contexto aberto o resumo fica onde estava fechado, na linha dos dados, e só a caixa desce (22,5 rem, fonte ${rotuloFonte}): ${JSON.stringify({ aberto, fechado })}`);
  }
  await av(`document.documentElement.style.fontSize = ''; 1`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  const nomeCtx = await av(`document.querySelector('.gravacao-item[data-id="semente-03"] .nome').textContent.trim()`);
  confere(/10/.test(nomeCtx) && /^(Hymn|Himno|Hino)/.test(nomeCtx), `Gravador: o nome padrão de uma gravação com hino diz o hino: "${nomeCtx}"`);
  // Favoritar, filtrar por favoritas e tirar a estrela.
  const item05 = `.gravacao-item[data-id="semente-05"]`;
  await av(`document.querySelector('${item05} .estrela').click(); 1`);
  await dormir(400);
  confere((await av(`document.querySelector('${item05} .estrela').getAttribute('aria-pressed')`)) === "true", "Gravador: tocar na estrela favorita a gravação (aria-pressed)");
  await av(`document.querySelector('#filtro-gravacoes input[value="favoritas"]').click(); 1`);
  await dormir(300);
  confere(JSON.stringify(await ids()) === JSON.stringify(["semente-05"]), `Gravador: o filtro "Favoritas" mostra só a favorita: ${JSON.stringify(await ids())}`);
  // Renomear: o nome novo aparece, a busca o acha, e vazio volta ao nome padrão.
  await av(`document.querySelector('${item05} .renomear-botao').click(); 1`);
  await dormir(200);
  const campo = await av(`document.activeElement?.tagName`);
  confere(campo === "INPUT", `Gravador: renomear abre o campo com o foco nele: ${campo}`);
  confere((await av(`document.querySelector('${item05} .renomear-botao').disabled`)) === true, "Gravador: com a edição aberta o botão Renomear fica desabilitado (não apaga o rascunho)");
  // O campo corta em 80 caracteres visíveis na hora (e não só ao salvar).
  const cortou = await av(`(() => { const i = document.querySelector('${item05} .renomear input'); i.value = 'x'.repeat(120); i.dispatchEvent(new Event('input', { bubbles: true })); return i.value.length; })()`);
  confere(cortou === 80, `Gravador: o campo do nome corta em 80 caracteres ao digitar: ${cortou}`);
  const escrever = (v) => av(`(() => { const i = document.querySelector('${item05} .renomear input'); i.value = new TextDecoder().decode(Uint8Array.from('${Buffer.from(v, 'utf8').toString('hex')}'.match(/../g) ?? [], (h) => parseInt(h, 16))); i.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('${item05} .renomear').requestSubmit(); return 1; })()`);
  await escrever("Ensaio do coro");
  await dormir(500);
  const renomeada = await av(`({ nome: document.querySelector('${item05} .nome')?.textContent.trim(), foco: document.activeElement?.classList.contains('renomear-botao') })`);
  confere(renomeada.nome === "Ensaio do coro" && renomeada.foco === true, `Gravador: o nome novo aparece e o foco volta ao botão Renomear: ${JSON.stringify(renomeada)}`);
  await av(`document.querySelector('#filtro-gravacoes input[value="todas"]').click(); 1`);
  await digitar("ensaio");
  await dormir(300);
  confere(JSON.stringify(await ids()) === JSON.stringify(["semente-05"]), `Gravador: a busca acha pelo nome que a pessoa deu: ${JSON.stringify(await ids())}`);
  await av(`document.getElementById('limpar-filtros')?.click(); 1`);
  await digitar("");
  await dormir(300);
  await av(`document.querySelector('${item05} .renomear-botao').click(); 1`);
  await dormir(200);
  await escrever("   ");
  await dormir(500);
  const padrao = await av(`document.querySelector('${item05} .nome')?.textContent.trim()`);
  confere(/^(Recording|Gravação|Grabación) /.test(padrao ?? ""), `Gravador: nome vazio volta ao nome padrão: "${padrao}"`);
  // Tirar a estrela com o filtro "Favoritas" ligado: a gravação sai da lista e o foco NÃO se perde (vai ao item seguinte; sem nenhum, ao título da lista).
  const item06 = `.gravacao-item[data-id="semente-06"]`;
  await av(`document.querySelector('${item06} .estrela').click(); 1`); // a 05 já é favorita (marcada acima): agora são duas
  await dormir(500);
  await av(`document.querySelector('#filtro-gravacoes input[value="favoritas"]').click(); 1`);
  await dormir(300);
  confere(JSON.stringify(await ids()) === JSON.stringify(["semente-05", "semente-06"]), `Gravador: com duas favoritas o filtro mostra as duas: ${JSON.stringify(await ids())}`);
  await av(`(() => { const b = document.querySelector('${item05} .estrela'); b.focus(); b.click(); return 1; })()`);
  await dormir(500);
  const focoNoOutro = await av(`({ ids: [...document.querySelectorAll('.gravacao-item')].map((e) => e.dataset.id), foco: document.activeElement?.closest('.gravacao-item')?.dataset.id ?? null })`);
  confere(JSON.stringify(focoNoOutro.ids) === JSON.stringify(["semente-06"]) && focoNoOutro.foco === "semente-06", `Gravador: tirar a estrela com o filtro Favoritas tira o item da lista e o foco vai ao item seguinte: ${JSON.stringify(focoNoOutro)}`);
  await av(`(() => { const b = document.querySelector('${item06} .estrela'); b.focus(); b.click(); return 1; })()`);
  await dormir(500);
  const semFav = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, aviso: !!document.getElementById('sem-resultado'), foco: document.activeElement?.id ?? null })`);
  confere(semFav.itens === 0 && semFav.aviso && semFav.foco === "titulo-guardadas", `Gravador: tirando a última estrela o filtro mostra o aviso e o foco vai ao título da lista: ${JSON.stringify(semFav)}`);
  await av(`document.getElementById('limpar-filtros').click(); 1`);
  await dormir(300);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  // Um arquivo que não toca (os zeros semeados não decodificam): a tela explica e devolve o botão "Ouvir" para tentar de novo, em vez de deixar um player cinza.
  await av(`document.querySelectorAll('.gravacao-item .ouvir')[0].click(); 1`);
  await dormir(1200);
  const naoToca = await av(`(() => { const i = document.querySelectorAll('.gravacao-item')[0]; return { audio: !!i.querySelector('.posicao') || !!document.querySelector('.mini'), erro: i.querySelector('.erro-item')?.textContent.trim() ?? null, ouvir: !!i.querySelector('.ouvir') }; })()`);
  confere(naoToca.audio === false && naoToca.ouvir === true && /Could not open|Não foi possível abrir|No se pudo abrir/.test(naoToca.erro ?? ""), `Gravador: um arquivo que não toca mostra o erro e devolve o botão Ouvir: ${JSON.stringify(naoToca)}`);
  // Apagar todas: o primeiro toque só pede confirmação; o segundo esvazia a lista e o resumo.
  await av(`document.getElementById('apagar-todas').click(); 1`);
  await dormir(200);
  const todasPede = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, texto: document.getElementById('apagar-todas').textContent.replace(/\\s+/g, ' ').trim() })`);
  confere(todasPede.itens === 20 && /25/.test(todasPede.texto), `Gravador: "Apagar todas" pede confirmação dizendo quantas (25) e nada some (20 na tela): ${JSON.stringify(todasPede)}`);
  await av(`document.getElementById('apagar-todas').click(); 1`);
  await dormir(600);
  const tudoApagado = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, vazio: !!document.getElementById('lista-vazia'), resumo: !!document.getElementById('resumo-gravacoes') })`);
  confere(tudoApagado.itens === 0 && tudoApagado.vazio === true && tudoApagado.resumo === false, `Gravador: confirmando, "Apagar todas" esvazia a lista e o resumo: ${JSON.stringify(tudoApagado)}`);
  // Filtros de ruído por rede neural (I-29): gravar DE VERDADE com o RNNoise e com o GTCRN no Chrome (AudioWorklet e WebAssembly locais, nada baixado). A gravação entra na lista, o botão mostra
  // o nível e o aviso "não foi possível ligar o filtro" NÃO aparece (se aparecesse, o filtro teria caído em silêncio para "sem filtro").
  for (const f of ["rnnoise", "gtcrn"]) {
    await av(`document.querySelector('#filtro-de-ruido input[value="${f}"]').click(); 1`);
    await dormir(200);
    // O nome técnico e o aviso ficam atrás do ⓘ: fechados, não existem; o botão abre e fecha (aria-expanded, aria-controls só aberto).
    const infoFechado = await av(`(() => { const b = document.querySelector('#filtro-de-ruido').parentElement.querySelector('button.info'); return { existe: !!b, expandido: b?.getAttribute('aria-expanded'), controla: b?.getAttribute('aria-controls') ?? null, rotulo: b?.getAttribute('aria-label'), texto: !!document.getElementById('ruido-tecnico') }; })()`);
    if (infoFechado.expandido === "false") await av(`document.querySelector('#filtro-de-ruido').parentElement.querySelector('button.info').click(); 1`);
    await dormir(150);
    const infoAberto = await av(`(() => { const b = document.querySelector('#filtro-de-ruido').parentElement.querySelector('button.info'); return { expandido: b.getAttribute('aria-expanded'), controla: b.getAttribute('aria-controls'), alvo: !!document.getElementById(b.getAttribute('aria-controls') ?? 'x') }; })()`);
    confere(infoFechado.existe && (f !== "rnnoise" || (infoFechado.expandido === "false" && infoFechado.controla === null && infoFechado.texto === false)) && /noise/i.test(infoFechado.rotulo) && infoAberto.expandido === "true" && infoAberto.controla === "ruido-info" && infoAberto.alvo, `Gravador: o ⓘ do Reduzir ruído abre a explicação (aria-expanded e aria-controls): ${JSON.stringify({ infoFechado, infoAberto })}`);
    const pilula = await av(`(() => { const rotulos = [...document.querySelectorAll('#filtro-de-ruido .segmentado label')].map((l) => l.textContent.trim()); const caixa = document.querySelector('#filtro-de-ruido .segmentado'); const r = [...document.querySelectorAll('#filtro-de-ruido .segmentado label')].map((l) => l.getBoundingClientRect()); return { rotulos, tecnico: document.getElementById('ruido-tecnico')?.textContent.trim(), radius: getComputedStyle(caixa).borderTopLeftRadius, colados: r.every((x, i) => i === 0 || Math.abs(x.left - r[i - 1].right) < 4), numaLinha: new Set(r.map((x) => Math.round(x.top))).size === 1 }; })()`);
    confere(JSON.stringify(pilula.rotulos) === JSON.stringify(["Off", "Low", "Medium", "High"]) && pilula.tecnico === (f === "rnnoise" ? "RNNoise" : "GTCRN") && pilula.colados && pilula.numaLinha && parseFloat(pilula.radius) >= 8 && parseFloat(pilula.radius) <= 16, `Gravador: o filtro de ruído é uma pílula só (Off, Low, Medium, High, coladas e numa linha) e a linha miúda diz o filtro técnico (${f}): ${JSON.stringify(pilula)}`);
    const avisoRuido = await av(`document.getElementById('ruido-aviso')?.textContent.trim() ?? null`);
    confere(avisoRuido !== null && /speech|spoken/i.test(avisoRuido), `Gravador: com ${f} a linha miúda avisa que Médio e Alto são para voz falada e podem abafar instrumento: ${avisoRuido}`);
    const n0 = await av(`document.querySelectorAll('.gravacao-item').length`);
    await av(`document.getElementById('gravar').click(); 1`);
    await esperarGravando(`filtro ${f}`);
    await dormir(2500);
    const durante = await av(`({ gravando: document.getElementById('gravar').getAttribute('data-ativo'), noiseSuppression: window.__pedido?.audio?.noiseSuppression, fieldsetTravado: document.getElementById('filtro-de-ruido').disabled })`);
    await av(`document.getElementById('gravar').click(); 1`);
    await esperarGravacao(n0 + 1);
    const r = await av(`({ itens: document.querySelectorAll('.gravacao-item').length, info: document.querySelector('.gravacao-item .info')?.textContent.replace(/\\s+/g, ' ').trim() ?? null, avisoDeFiltro: [...document.querySelectorAll('.aviso')].some((a) => /filter|filtro/i.test(a.textContent)) })`);
    confere(
      durante.gravando === "true" && durante.noiseSuppression === false && durante.fieldsetTravado === true && r.itens === n0 + 1 && /^0:0[1-4] · .*KB/.test(r.info ?? "") && r.avisoDeFiltro === false,
      `Gravador: gravar com o filtro ${f} funciona (o filtro do aparelho fica desligado, a escolha trava enquanto grava, a gravação entra na lista e não cai para "sem filtro"): ${JSON.stringify({ durante, r })}`,
    );
  }
  await av(`document.querySelector('#filtro-de-ruido input[value="desligado"]').click(); 1`);
  await dormir(200);
  confere((await av(`localStorage.getItem('prefs.reduzir-ruido')`)) === "desligado", "Gravador: a escolha do filtro é lembrada (volta a Desligado)");
  await av(`document.getElementById('aba-hinos').click(); 1`);
  await dormir(300);

  // Um som de cada vez: dar o tom PARA o hino que estava tocando. Abre o hino, toca, volta à lista (client-side) e liga o Lá.
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.querySelector('a[href="/hino/999"]')`)); ) await dormir(250);
  await av(`document.querySelector('a[href="/hino/999"]').click(); 1`);
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.querySelector('#painel-ouvir button')`)); ) await dormir(250);
  await dormir(500);
  await av(`document.querySelector('#painel-ouvir button.tocar').click(); 1`);
  await dormir(700);
  await av(`document.querySelector('button.voltar').click(); 1`);
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-afinador')`)); ) await dormir(250);
  const miniAntes = await av(`!!document.querySelector('.mini')`);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(500);
  await clicarGrande(0);
  await dormir(900);
  const depoisDoTom = await av(`({ mini: !!document.querySelector('.mini'), tom: window.__bmTom?.tocando })`);
  confere(miniAntes === true && depoisDoTom.mini === false && depoisDoTom.tom === true, `dar o tom para o hino que tocava (o miniplayer some e o tom soa): antes=${miniAntes}, depois=${JSON.stringify(depoisDoTom)}`);
  await clicarGrande(0); // desliga o tom

  // Falha do áudio (Web Audio bloqueado ou indisponível): o aviso aparece, o botão volta ao normal, nada fica "tocando" e nenhuma promessa
  // rejeitada fica solta. Vale para ligar uma nota e também para a TROCA de nota/oitava com uma nota soando (a antiga tem de parar).
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-afinador')`)); ) await dormir(250);
  await dormir(500);
  await av(`window.__rejeicoes = []; addEventListener('unhandledrejection', (e) => window.__rejeicoes.push(String(e.reason))); 1`);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(400);
  await av(`window.__ACOriginal = window.AudioContext; window.AudioContext = class { constructor() { throw new Error('sem áudio'); } }; 1`);
  await clicarGrande(0);
  await dormir(600);
  const audioFalhou = await av(`({ aviso: !!document.querySelector('#painel-afinador .aviso.erro'), pressionado: document.querySelectorAll('#painel-afinador :is(.grande, .tocar-nota)')[0].getAttribute('data-ativo'), rejeicoes: window.__rejeicoes.length })`);
  confere(audioFalhou.aviso && audioFalhou.pressionado === "false" && audioFalhou.rejeicoes === 0, `áudio indisponível: aviso na tela, botão normal e nenhuma promessa rejeitada solta: ${JSON.stringify(audioFalhou)}`);
  await av(`window.AudioContext = window.__ACOriginal; 1`);
  await clicarGrande(0);
  await dormir(900);
  const recuperou = await av(`({ aviso: !!document.querySelector('#painel-afinador .aviso.erro'), tocando: window.__bmTom?.tocando })`);
  confere(!recuperou.aviso && recuperou.tocando === true, `tentar de novo funciona e o aviso some: ${JSON.stringify(recuperou)}`);
  await clicarGrande(0); // desliga o Lá
  await av(`document.querySelector('#painel-afinador details summary').click(); 1`); // abre o cartão (a tela foi recarregada: volta fechado)
  await dormir(300);
  await clicarGrande(1); // liga a nota escolhida
  await dormir(900);
  await av(`window.__resumeOriginal = AudioContext.prototype.resume; AudioContext.prototype.resume = () => Promise.reject(new Error('resume falhou')); 1`);
  await av(`[...document.querySelectorAll('#painel-afinador .oitava button')].find((b) => /up|acima|arriba/i.test(b.getAttribute('aria-label'))).click(); 1`);
  await dormir(700);
  const trocaFalhou = await av(`({ aviso: !!document.querySelector('#painel-afinador .aviso.erro'), pressionado: document.querySelectorAll('#painel-afinador :is(.grande, .tocar-nota)')[1].getAttribute('data-ativo'), soando: window.__bmTom.tocando, rejeicoes: window.__rejeicoes.length })`);
  confere(trocaFalhou.aviso && trocaFalhou.pressionado === "false" && trocaFalhou.soando === false && trocaFalhou.rejeicoes === 0, `a troca de nota que falha para a nota antiga, avisa e não deixa rejeição solta: ${JSON.stringify(trocaFalhou)}`);
  await av(`AudioContext.prototype.resume = window.__resumeOriginal; 1`);

  // ---- Temporizador do afinador (I-13): o padrão é "até parar" (como sempre); com 10 s o tom para sozinho; trocar de nota recomeça a contagem ----
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-afinador')`)); ) await dormir(250);
  await dormir(500);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(600);
  const estadoTemporizador = () => av(`(() => { const d = document.getElementById('cartao-temporizador'); return { aberto: d.open, resumo: d.querySelector('summary').textContent.replace(/\\s+/g, ' ').trim() }; })()`);
  const faltam = () => av(`(() => { const s = document.querySelector('#painel-afinador :is(.grande, .tocar-nota)[data-ativo="true"] span[aria-hidden="true"]'); const m = s?.textContent.match(/\\d+/); return m ? Number(m[0]) : null; })()`);
  const soando = () => av(`window.__bmTom?.tocando === true`);
  const tmp0 = await estadoTemporizador();
  confere(tmp0.aberto === false && /Off|Desligado|Apagado/.test(tmp0.resumo), `Temporizador: o cartão começa fechado e em "desligado": ${JSON.stringify(tmp0)}`);

  // Padrão ("até parar"): o tom NÃO para sozinho, nem depois de mais que o maior tempo oferecido.
  await clicarGrande(0);
  await dormir(11500);
  const semLimite = { soando: await soando(), faltam: await faltam() };
  semLimite.barra = await av(`!!document.querySelector('#painel-afinador .barra')`);
  confere(semLimite.soando === true && semLimite.faltam === null && semLimite.barra === false, `Temporizador em "até parar": depois de 11 s o tom segue soando, sem contagem e sem barra de progresso: ${JSON.stringify(semLimite)}`);
  await clicarGrande(0); // para
  await dormir(300);

  // 10 s: o botão mostra o que falta e o tom para sozinho.
  await av(`document.querySelector('#cartao-temporizador summary').click(); 1`);
  const pilulaTempo = await av(`(() => { const c = document.querySelector('#cartao-temporizador .segmentado'); const ls = [...c.querySelectorAll('label')]; const r = ls.map((l) => l.getBoundingClientRect()); return { rotulos: ls.map((l) => l.textContent.trim()), radius: getComputedStyle(c).borderTopLeftRadius, numaLinha: new Set(r.map((x) => Math.round(x.top))).size === 1, ativo: c.querySelector('label.ativo')?.textContent.trim() ?? null }; })()`);
  confere(JSON.stringify(pilulaTempo.rotulos) === JSON.stringify(["Off", "10 s", "20 s", "30 s"]) && pilulaTempo.numaLinha && parseFloat(pilulaTempo.radius) >= 8 && parseFloat(pilulaTempo.radius) <= 16 && pilulaTempo.ativo === "Off", `Temporizador: é uma pílula só (Off, 10 s, 20 s, 30 s, numa linha, com o canto do app) e começa em Off: ${JSON.stringify(pilulaTempo)}`);
  await dormir(300);
  await av(`document.querySelector('#painel-afinador input[name="limite"][value="10"]').click(); 1`);
  await dormir(300);
  const tmp1 = await estadoTemporizador();
  confere(tmp1.aberto === true && /10 s/.test(tmp1.resumo), `Temporizador: escolher 10 s aparece no resumo do cartão: ${JSON.stringify(tmp1)}`);
  await clicarGrande(0);
  await dormir(1500);
  const barra = () => av(`(() => { const b = document.querySelector('#painel-afinador :is(.grande, .tocar-nota)[data-ativo="true"]'); const r = b?.querySelector('.barra'); return r ? r.getBoundingClientRect().width / b.getBoundingClientRect().width : null; })()`);
  const b1 = await barra();
  confere(b1 !== null && b1 >= 0.05 && b1 <= 0.25, `Temporizador de 10 s: a barra de progresso começa pequena (~10% aos 1,5 s): ${b1 === null ? "sem barra" : Math.round(b1 * 100) + "%"}`);
  const f1 = await faltam();
  confere(f1 !== null && f1 >= 8 && f1 <= 10 && (await soando()), `Temporizador de 10 s: o botão mostra o que falta (8 a 10 s após 1,5 s) e o tom soa: faltam ${f1}`);
  // Contando, os dois botões seguem na altura de repouso: "Parar · 8 s" cabe no botão de 34% sem quebrar.
  const alturasContando = await av(`(() => { const p = document.getElementById('painel-afinador'); return ['.tocar-la', '.tocar-nota'].map((c) => Math.round(p.querySelector(c).getBoundingClientRect().height)); })()`);
  confere(alturasContando.every((h) => h <= 72), `Afinador: contando, os dois botões não crescem (o texto não quebra): ${JSON.stringify(alturasContando)}`);
  const rotuloAcessivel = await av(`document.querySelector('#painel-afinador :is(.grande, .tocar-nota)[data-ativo="true"]').textContent.replace(/\\s+/g, ' ').trim()`);
  confere(/^(Stop|Parar|Detener) · \d+ s$/.test(rotuloAcessivel), `Temporizador: o botão segue sendo o de parar, com a contagem junto e o separador com espaços: "${rotuloAcessivel}"`);

  // Trocar de nota recomeça a contagem: aos ~7 s faltam ~3; ao tocar a outra nota, voltam a faltar ~10.
  await dormir(5500);
  const b2 = await barra();
  confere(b2 !== null && b2 >= 0.5 && b2 <= 0.85, `Temporizador de 10 s: aos ~7 s a barra de progresso está em ~70%: ${b2 === null ? "sem barra" : Math.round(b2 * 100) + "%"}`);
  const f2 = await faltam();
  confere(f2 !== null && f2 >= 2 && f2 <= 4, `Temporizador de 10 s: aos ~7 s faltam ~3: faltam ${f2}`);
  await av(`document.querySelector('#painel-afinador details summary').click(); 1`); // abre "Outra nota"
  await dormir(300);
  await clicarGrande(1);
  await dormir(1300);
  const f3 = await faltam();
  confere(f3 !== null && f3 >= 8 && (await soando()), `Temporizador: tocar outra nota recomeça a contagem (faltam ${f3}, e sem recomeçar seriam ~1)`);
  // Na nota escolhida (botão de contorno): uma só barra, de cor visível sobre o fundo do botão; e as legendas chegam ao leitor de tela pelo aria-describedby.
  const notaAtiva = await av(`(() => { const b = document.querySelector('#painel-afinador .tocar-nota'); const barras = b.querySelectorAll('.barra'); const cor = barras[0] ? getComputedStyle(barras[0]).backgroundColor : null; const fundo = getComputedStyle(b).backgroundColor; const la = document.querySelector('#painel-afinador .tocar-la');
    return { barras: barras.length, visivel: !!cor && cor !== fundo, nome: b.getAttribute('aria-label'), descNota: document.getElementById(b.getAttribute('aria-describedby'))?.textContent.trim(), descLa: document.getElementById(la.getAttribute('aria-describedby'))?.textContent.trim() }; })()`);
  confere(notaAtiva.barras === 1 && notaAtiva.visivel && !!notaAtiva.descNota && !!notaAtiva.descLa, `Afinador: uma só barra na nota escolhida, com cor diferente do fundo, e as legendas ligadas aos botões: ${JSON.stringify(notaAtiva)}`);

  // Passados os 10 s, o tom para sozinho: o botão volta a "tocar" e o leitor de tela é avisado.
  await dormir(10500);
  const fim10 = await av(`({ soando: window.__bmTom.tocando, pressionados: document.querySelectorAll('#painel-afinador :is(.grande, .tocar-nota)[data-ativo="true"]').length, aviso: document.querySelector('#painel-afinador [role="status"]').textContent.trim() })`);
  confere(fim10.soando === false && fim10.pressionados === 0 && /timer|temporizador/i.test(fim10.aviso), `Temporizador: passado o tempo o tom para sozinho, os botões voltam a "tocar" e o leitor de tela é avisado: ${JSON.stringify(fim10)}`);

  // Mudar o tempo com o tom soando vale a partir de agora: 30 s recomeça a contagem de 30; "até parar" cancela a contagem.
  await clicarGrande(0);
  await dormir(1200);
  await av(`document.querySelector('#painel-afinador input[name="limite"][value="30"]').click(); 1`);
  await dormir(1200);
  const f4 = await faltam();
  confere(f4 !== null && f4 >= 27 && f4 <= 30, `Temporizador: mudar para 30 s com o tom soando recomeça a contagem (faltam ${f4})`);
  await av(`document.querySelector('#painel-afinador input[name="limite"][value="0"]').click(); 1`);
  await dormir(700);
  const f5 = { faltam: await faltam(), soando: await soando() };
  confere(f5.faltam === null && f5.soando === true, `Temporizador: voltar a "até parar" com o tom soando cancela a contagem e o tom segue: ${JSON.stringify(f5)}`);
  await clicarGrande(0); // para
  await dormir(300);

  // A corrida da troca de nota: se a contagem ANTIGA zera enquanto o áudio da nota nova ainda está iniciando, ela não pode parar a nota nova.
  // Atrasa o início do áudio em 4 s (o `resume` do AudioContext) e troca de nota aos ~7,5 s de uma contagem de 10 s: a antiga zeraria 2,5 s depois
  // do clique, DENTRO da espera. Com a contagem antiga cancelada no começo da troca, a nota nova toca depois do atraso e a contagem recomeça.
  const aberta = await av(`document.querySelector('#painel-afinador details').open`);
  if (!aberta) await av(`document.querySelector('#painel-afinador details summary').click(); 1`);
  await dormir(300);
  await av(`document.querySelector('#painel-afinador input[name="limite"][value="10"]').click(); 1`);
  await clicarGrande(0);
  await dormir(7500);
  await av(`window.__resumeLento = AudioContext.prototype.resume; AudioContext.prototype.resume = function () { return new Promise((ok) => setTimeout(() => ok(window.__resumeLento.call(this)), 4000)); }; 1`);
  await clicarGrande(1); // troca para a outra nota (o áudio dela demora 4 s para iniciar)
  await dormir(5800);
  const corridaDaTroca = { soando: await soando(), faltam: await faltam() };
  confere(corridaDaTroca.soando === true && corridaDaTroca.faltam !== null && corridaDaTroca.faltam >= 7 && corridaDaTroca.faltam <= 10, `Temporizador: a contagem antiga zerar durante o início da nota nova não a para; a contagem recomeça com ela (faltam ${corridaDaTroca.faltam}): ${JSON.stringify(corridaDaTroca)}`);
  await av(`AudioContext.prototype.resume = window.__resumeLento; 1`);
  await clicarGrande(1); // para
  await dormir(300);

  // ---- O aviso do primeiro acesso: com só o pacote de exemplo, oferece baixar o hinário; "Agora não" o dispensa e a escolha é lembrada; o mesmo botão segue em Ajustes ----
  const RAIZ_URL = `http://127.0.0.1:${PORTA_VITE}/`;
  const irParaInicio = async () => {
    await enviar("Page.navigate", { url: RAIZ_URL });
    for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-afinador')`)); ) await dormir(250);
    await dormir(700);
  };
  const estadoAviso = () => av(`({ aberto: !!document.querySelector('dialog.aviso-hinario[open]'), titulo: document.querySelector('dialog.aviso-hinario h2')?.textContent ?? null, baixar: document.getElementById('primeiro-uso-baixar-hinario')?.textContent.replace(/\\s+/g, ' ').trim() ?? null, partituras: document.getElementById('primeiro-uso-baixar-partituras')?.disabled ?? null, agoraNaoTexto: document.getElementById('hinario-agora-nao')?.textContent.trim() ?? null, baixaTudo: [...document.querySelectorAll('dialog.aviso-hinario[open] button')].some((b) => /tudo/i.test(b.textContent)), agoraNao: !!document.getElementById('hinario-agora-nao'), lembrado: localStorage.getItem('prefs.hinario_aviso') })`);
  await av(`localStorage.removeItem('prefs.hinario_aviso'); sessionStorage.setItem('e2e-exemplo', '1'); 1`);
  await irParaInicio();
  const av0p = await estadoAviso();
  confere(av0p.aberto && av0p.agoraNao && av0p.baixar === null && av0p.lembrado === null, `Primeiro uso (I-71): com só o pacote de exemplo, a janela abre no passo do tom, com Agora não: ${JSON.stringify(av0p)}`);
  // Passo 1 (tom): escolher Si♭ e continuar; passo 2 (voz): escolher Tenor e continuar; passo 3: Baixar com o total.
  await av(`document.querySelector('input[name="primeiro-uso-tom"][value="sib"]').click(); document.getElementById('primeiro-uso-continuar').click(); 1`);
  await dormir(300);
  await av(`document.querySelector('input[name="primeiro-uso-voz"][value="tenor"]').click(); document.getElementById('primeiro-uso-continuar').click(); 1`);
  await dormir(300);
  const escolhas = await av(`({ tom: localStorage.getItem('partituras.tom'), instrumento: localStorage.getItem('prefs.afinador.instrumento'), padrao: localStorage.getItem('prefs.solo-padrao') })`);
  confere(escolhas.tom === 'sib' && escolhas.instrumento === '2' && escolhas.padrao === '{"voz":"tenor","modo":"desligado"}', `Primeiro uso: Si♭ grava o tom das partituras e o do Afinador, e Tenor vira o padrão do Só a minha voz: ${JSON.stringify(escolhas)}`);
  const av0 = await estadoAviso();
  confere(av0.aberto && /\d/.test(av0.baixar ?? "") && av0.partituras === true && /^(Agora não, explorar|Not now, explore|Ahora no, explorar)/.test(av0.agoraNaoTexto ?? "") && !av0.baixaTudo && av0.lembrado === null, `Primeiro acesso (I-74): no último passo, o hinário tem o seu botão (com o tamanho), as partituras ficam desabilitadas sem o hinário, não há botão que baixe tudo e há "Agora não, explorar...": ${JSON.stringify(av0)}`);
  // A janela tem margem nas laterais (em retrato, numa tela estreita): sobra pelo menos 1 rem de margem de cada lado.
  const folga = await av(`(() => { const r = document.querySelector('dialog.aviso-hinario[open]').getBoundingClientRect(); return { esq: Math.round(r.left), dir: Math.round(innerWidth - r.right), largura: innerWidth }; })()`);
  confere(folga.esq >= 16 && folga.dir >= 16, `o aviso do hinário tem margem nas laterais: ${JSON.stringify(folga)}`);
  await av(`document.getElementById('hinario-agora-nao').click(); 1`);
  await dormir(400);
  const av1 = await estadoAviso();
  confere(!av1.aberto && av1.lembrado === 'dispensado', `"Agora não" fecha o aviso e a escolha é lembrada: ${JSON.stringify(av1)}`);
  await irParaInicio();
  const av2 = await estadoAviso();
  confere(!av2.aberto, `depois de dispensar, o aviso não volta ao reabrir o app: ${JSON.stringify(av2)}`);
  await av(`localStorage.removeItem('partituras.tom'); localStorage.removeItem('prefs.afinador.instrumento'); localStorage.removeItem('prefs.solo-padrao'); 1`);
  await av(`sessionStorage.removeItem('e2e-exemplo'); localStorage.removeItem('prefs.hinario_aviso'); 1`);
  await irParaInicio();
  const av3 = await estadoAviso();
  confere(!av3.aberto, `com o hinário de verdade instalado o aviso não aparece: ${JSON.stringify(av3)}`);

  // ---- As abas Afinador, Gravador e Metrônomo: sem texto explicativo, com o botão principal no topo; as listas de recentes mostram só quantos itens CABEM na tela ----
  const topoDaAba = (id) => av(`(() => { const p = document.getElementById('painel-${id}'); const b = p.querySelector('button.primario.grande'); const r = b.getBoundingClientRect(); const pr = p.getBoundingClientRect();
    return { explica: [...p.querySelectorAll('p')].filter((e) => !e.classList.contains('so-leitor') && (e.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)).length, botaoNoTopo: Math.round(r.top - pr.top) <= 4, antes: [...p.querySelectorAll('button, input, select, summary')].indexOf(b) }; })()`);
  await irParaInicio();
  for (const id of ['afinador', 'gravador', 'metronomo']) {
    await av(`document.getElementById('aba-${id}').click(); 1`);
    await dormir(500);
    const topo = await topoDaAba(id);
    confere(topo.explica === 0 && topo.botaoNoTopo && topo.antes === 0, `aba ${id}: sem texto explicativo e o botão principal é o primeiro da aba, no topo: ${JSON.stringify(topo)}`);
  }
  const dezMetronomo = Array.from({ length: 10 }, (_, i) => ({ bpm: 60 + i * 10, compasso: 4 }));
  await av(`localStorage.setItem('prefs.metronomo', JSON.stringify({ bpm: 120, compasso: 4, recentes: ${JSON.stringify(dezMetronomo)} })); localStorage.setItem('prefs.afinador', JSON.stringify({ recentes: ${JSON.stringify(Array.from({ length: 10 }, (_, i) => ({ classe: i, oitava: 4 })))} })); 1`);
  await irParaInicio();
  const cabem = async (id) => {
    await av(`document.getElementById('aba-${id}').click(); 1`);
    await dormir(700);
    return av(`(() => { const bs = [...document.querySelectorAll('#painel-${id} .recentes button')]; const ult = bs.at(-1)?.getBoundingClientRect(); return { n: bs.length, fimUltimo: ult ? Math.round(ult.bottom + window.scrollY) : null, tela: Math.round(window.innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--altura-navegacao')) || 0) - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--altura-miniplayer')) || 0)), rolagemMax: document.documentElement.scrollHeight - window.innerHeight }; })()`);
  };
  const metEmPe = await cabem('metronomo');
  confere(metEmPe.n >= 1 && metEmPe.n <= 10 && metEmPe.fimUltimo <= metEmPe.tela, `Metrônomo (celular em pé): a lista dos últimos mostra só os ${metEmPe.n} que cabem na tela, sem cortar nenhum: ${JSON.stringify(metEmPe)}`);
  const afiEmPe = await cabem('afinador');
  confere(afiEmPe.n >= 1 && afiEmPe.n <= 10 && afiEmPe.fimUltimo <= afiEmPe.tela, `Afinador (celular em pé): a lista das notas recentes mostra só as ${afiEmPe.n} que cabem na tela: ${JSON.stringify(afiEmPe)}`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 915, height: 412, deviceScaleFactor: 1, mobile: true });
  await dormir(700);
  const metDeitado = await cabem('metronomo');
  confere(metDeitado.n >= 1 && metDeitado.n <= metEmPe.n, `Metrônomo (deitado, tela mais baixa): a lista nunca cresce (${metDeitado.n} contra ${metEmPe.n} em pé): ${JSON.stringify(metDeitado)}`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(700);
  const metVoltou = await cabem('metronomo');
  confere(metVoltou.n === metEmPe.n, `girar de volta devolve a mesma quantidade (${metVoltou.n}): ${JSON.stringify(metVoltou)}`);
  // Dar uma nota em "Outra nota" a põe no topo da lista do afinador (sem repetir) e a lista a mostra.
  await av(`localStorage.removeItem('prefs.afinador'); 1`);
  await irParaInicio();
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(500);
  await av(`document.querySelector('#painel-afinador .tocar-nota').click(); 1`);
  await dormir(800);
  await av(`const b = document.querySelectorAll('#painel-afinador .oitava button')[1]; b.click(); b.click(); 1`); // sobe duas oitavas COM o tom soando: não registra
  await dormir(300);
  await av(`document.querySelector('#painel-afinador .tocar-nota').click(); 1`); // para
  await dormir(300);
  const afi1 = await av(`({ salvo: localStorage.getItem('prefs.afinador'), lista: [...document.querySelectorAll('#painel-afinador .recentes button')].map((b) => b.textContent.trim()) })`);
  confere(/"recentes":\[\{"classe":0,"oitava":4\}\]/.test(afi1.salvo ?? '') && afi1.lista.length === 1 && /Hz/.test(afi1.lista[0]), `Afinador: a nota dada em Outra nota entra na lista dos recentes e é lembrada: ${JSON.stringify(afi1)}`);
  await av(`localStorage.removeItem('prefs.afinador'); localStorage.removeItem('prefs.metronomo'); 1`);

  // ---- Ajustes: o que ficou aberto é lembrado, o valor ruim volta ao padrão e o link da aba Partitura abre o Conteúdo sem gravar (I-24, fatias 3 e 4) ----
  const AJ = `http://127.0.0.1:${PORTA_VITE}/ajustes`;
  const irParaAjustes = async (url) => {
    await enviar("Page.navigate", { url });
    for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('cartao-aparencia')`)); ) await dormir(250);
    await dormir(500);
  };
  const estadoCartoes = () => av(`(() => { const a = (id) => document.getElementById(id)?.open; return { aparencia: a('cartao-aparencia'), idioma: a('cartao-idioma'), conteudo: a('conteudo'), salvo: localStorage.getItem('prefs.ajustes') }; })()`);
  // "Em nome do Senhor Jesus" fica na barra de cima, ao lado do título Ajustes, numa linha só (e não numa caixa de aviso), em telas largas e estreitas.
  await irParaAjustes(AJ);
  for (const largura of [412, 360, 320]) {
    await enviar("Emulation.setDeviceMetricsOverride", { width: largura, height: 915, deviceScaleFactor: 1, mobile: true });
    await dormir(400);
    const nome = await av(`(() => {
      const n = document.querySelector('header .nome-senhor'); const h = document.querySelector('header h1'); if (!n || !h || n.offsetParent === null) return { semFrase: true };
      const r = n.getBoundingClientRect(); const rh = h.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(h).lineHeight);
      return { texto: n.textContent.trim(), ao_lado: r.top < rh.bottom, tituloUmaLinha: rh.height <= lh * 1.2, tituloInteiro: h.scrollWidth <= h.clientWidth + 1 && rh.right <= window.innerWidth,
        fraseCabe: n.scrollWidth <= n.clientWidth + 1 && r.right <= window.innerWidth && r.left >= 0, naCaixa: [...document.querySelectorAll('main .aviso')].some((e) => e.textContent.includes(n.textContent.trim())) };
    })()`);
    confere(nome && /Lord Jesus|Senhor Jesus|Señor Jesús/.test(nome.texto) && nome.tituloUmaLinha && nome.tituloInteiro && nome.fraseCabe && !nome.naCaixa, `Ajustes (${largura} px): "Em nome do Senhor Jesus" na barra de cima (${nome?.ao_lado ? "ao lado do título" : "na linha de baixo, em tela estreita"}), o título Ajustes numa linha só e a frase inteira na tela: ${JSON.stringify(nome)}`);
  }
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(300);
  // ---- As duas notas do Afinador: o Lá (34%) e a nota escolhida (66%) lado a lado, na mesma linha, com a legenda embaixo e sem Play no cabeçalho do cartão; em telas de celular e a 320 px ----
  await irParaInicio();
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(500);
  const duasNotas = () => av(`(() => { const p = document.getElementById('painel-afinador'); const la = p.querySelector('.tocar-la'), nota = p.querySelector('.tocar-nota'); const rl = la.getBoundingClientRect(), rn = nota.getBoundingClientRect(); const rc = p.querySelector('.duas-notas').getBoundingClientRect();
    return { mesmaLinha: Math.abs(rl.top - rn.top) < 1 && Math.abs(rl.height - rn.height) < 1, proporcao: Math.round((rl.width / (rl.width + rn.width)) * 100), alturaMin: Math.round(Math.min(rl.height, rn.height)), cabem: rl.left >= rc.left - 1 && rn.right <= rc.right + 1, semPlayNoCartao: !p.querySelector('details summary button, details > button'), legendas: [...p.querySelectorAll('.legenda')].map((e) => e.textContent.trim()) }; })()`);
  for (const [largura, dpr] of [[412, 1], [412, 2.625], [412, 3.5], [360, 3], [320, 2]]) {
    await enviar("Emulation.setDeviceMetricsOverride", { width: largura, height: 915, deviceScaleFactor: dpr, mobile: true });
    await dormir(300);
    const d = await duasNotas();
    confere(d.mesmaLinha && d.proporcao >= 32 && d.proporcao <= 36 && d.alturaMin >= 48 && d.cabem && d.semPlayNoCartao && d.legendas.length === 2, `Afinador a ${largura} px (${dpr}x): o Lá e a nota escolhida lado a lado, 34% e 66%, sem Play no cabeçalho do cartão: ${JSON.stringify(d)}`);
  }
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(300);

  // ---- Saída de áudio (Ajustes): o cartão mostra a rota, os três modos, guarda a escolha POR rota e explica quando ainda não há medida ----
  await irParaAjustes(AJ);
  // O aviso "app independente" em Ajustes fica até o "Concordo"; depois some e a escolha fica guardada.
  await av(`localStorage.removeItem('prefs.aviso-independente'); 1`);
  await irParaAjustes(AJ);
  const ci0 = await av(`({ aviso: !!document.getElementById('aviso-independente'), botao: !!document.getElementById('aviso-concordo') })`);
  confere(ci0.aviso && ci0.botao, `Ajustes mostra o aviso do app independente com o botão Concordo: ${JSON.stringify(ci0)}`);
  await av(`document.getElementById('aviso-concordo').click(); 1`);
  await dormir(300);
  const ci1 = await av(`({ aviso: !!document.getElementById('aviso-independente'), guardado: localStorage.getItem('prefs.aviso-independente') })`);
  confere(!ci1.aviso && ci1.guardado === '1', `depois do Concordo o aviso some e a escolha é guardada: ${JSON.stringify(ci1)}`);
  const avisoNoSobre = await av(`(() => { const p = document.getElementById('aviso-sobre'); return { achou: !!p, texto: p?.textContent.replace(/\\s+/g, ' ').trim() ?? '', primeiro: p?.parentElement?.firstElementChild === p }; })()`);
  confere(avisoNoSobre.achou && avisoNoSobre.primeiro && /não oficial|no oficial|unofficial|not official/i.test(avisoNoSobre.texto), `o aviso de app não oficial fica fixo, como primeiro parágrafo do cartão Sobre, mesmo depois do Concordo: ${JSON.stringify(avisoNoSobre)}`);
  await av(`(() => { const d = document.querySelector('#cartao-saida'); if (d && !d.open) d.querySelector('summary').click(); return 1; })()`);
  await dormir(300);
  const saidaInfo0 = await av(`(() => { const b = document.querySelector('#cartao-saida button.info'); const antes = { aberto: b?.getAttribute('aria-expanded'), texto: !!document.getElementById('saida-medida') }; b?.click(); return antes; })()`);
  await dormir(200);
  confere(saidaInfo0.aberto === 'false' && saidaInfo0.texto === false, `Saída de áudio: a explicação e a medida ficam escondidas até o ⓘ ser aberto: ${JSON.stringify(saidaInfo0)}`);
  const saida0 = await av(`(() => ({ modos: [...document.querySelectorAll('input[name="modo-saida"]')].map((i) => i.value + ':' + i.checked), medida: document.getElementById('saida-medida')?.textContent ?? '', desc: document.getElementById('saida-descricao')?.textContent ?? '' }))()`);
  confere(saida0.modos.join() === 'automatico:true,estavel:false,medio:false,atraso:false' && /medir|Measure|medir/i.test(saida0.medida) && saida0.desc.length > 10, `Saída de áudio: quatro modos (automático e buffer alto, médio e baixo) com o automático marcado, a descrição e o aviso de que ainda não há medida: ${JSON.stringify(saida0)}`);
  await av(`document.querySelector('input[name="modo-saida"][value="estavel"]').click(); 1`);
  await dormir(200);
  const saida1 = await av(`(() => ({ guardado: localStorage.getItem('prefs.saida-audio'), marcado: document.querySelector('input[name="modo-saida"]:checked')?.value }))()`);
  confere(saida1.guardado === '{"alto-falante":"estavel"}' && saida1.marcado === 'estavel', `escolher "Buffer alto" guarda o modo da rota atual (alto-falante no navegador): ${JSON.stringify(saida1)}`);
  await av(`document.querySelector('input[name="modo-saida"][value="automatico"]').click(); 1`);
  await dormir(200);
  // A ordem dos cartões de Ajustes (todos no acordeão `name="ajustes"`), um assunto por cartão (I-65): interface (idioma, notas e oitavas, aparência), conteúdo, som (saída, diagnóstico,
  // qualidade do som), gravação, suporte e, no fim, Sobre e Créditos. A Troca rápida não é mais cartão: é uma seção da Aparência.
  const ordemCartoes = await av(`[...document.querySelectorAll('details[name="ajustes"]')].map((d) => d.id).join(' ')`);
  confere(ordemCartoes === 'cartao-idioma cartao-notas cartao-minha-musica cartao-aparencia conteudo cartao-saida cartao-diagnostico cartao-leve cartao-gravacao estado cartao-sobre cartao-creditos', `Ajustes: os cartões na ordem combinada: ${ordemCartoes}`);
  const trocaNaAparencia = await av(`(() => { const s = document.getElementById('secao-troca'); return { naAparencia: !!s && s.closest('details')?.id === 'cartao-aparencia', subtitulo: s?.querySelector('h3')?.textContent.trim() ?? '', lado: !!s?.querySelector('input[name="troca-lado"]'), altura: !!s?.querySelector('input[name="troca-altura"]'), semCartao: !document.getElementById('cartao-troca') }; })()`);
  confere(trocaNaAparencia.naAparencia && trocaNaAparencia.subtitulo.length > 0 && trocaNaAparencia.lado && trocaNaAparencia.altura && trocaNaAparencia.semCartao, `Ajustes: a Troca rápida é uma seção (com subtítulo) do cartão Aparência, não um cartão à parte: ${JSON.stringify(trocaNaAparencia)}`);
  // O atalho "Ainda com estalos?" no fim da Saída de áudio (aberta acima) abre o Diagnóstico de som, fecha a Saída (acordeão) e leva o foco ao título dele.
  await av(`document.getElementById('saida-ir-diagnostico').click(); 1`);
  await dormir(300);
  const atalhoDiag = await av(`({ diag: document.getElementById('cartao-diagnostico')?.open, saida: document.getElementById('cartao-saida')?.open, foco: document.activeElement === document.querySelector('#cartao-diagnostico summary'), hash: location.hash })`);
  confere(atalhoDiag.diag === true && atalhoDiag.saida === false && atalhoDiag.foco && atalhoDiag.hash === '', `Ajustes: o atalho da Saída de áudio abre o Diagnóstico de som, fecha a Saída e leva o foco ao título: ${JSON.stringify(atalhoDiag)}`);
  // Diagnóstico de som: o cartão vem logo depois da Saída de áudio e o botão está habilitado (sem clicar: abriria o pedido de microfone do Chrome).
  const diag = await av(`(() => { const saida = document.getElementById('cartao-saida')?.closest('section'); const prox = saida?.nextElementSibling; const c = document.getElementById('cartao-diagnostico'); if (c && !c.open) c.querySelector('summary').click(); const b = document.getElementById('diag-rodar'); return { depoisDaSaida: !!prox && prox.contains(c), botao: !!b, habilitado: b ? !b.disabled : false, resumo: c?.querySelector('summary')?.innerText ?? '' }; })()`);
  confere(diag.depoisDaSaida && diag.botao && diag.habilitado && /No test yet|Nenhum teste|Ninguna prueba/i.test(diag.resumo), `Ajustes: o cartão Diagnóstico de som vem depois da Saída de áudio, com o botão habilitado e o resumo "nenhum teste": ${JSON.stringify(diag)}`);
  // Diagnóstico de som, de ponta a ponta: clica em "Rodar teste" (microfone falso do Chrome, saída muda), responde "ouvi" e confere que o fluxo TERMINA, que o arquivo tem o formato /3, que `musica` e `laco` trazem um resultado
  // válido e que nenhuma faixa do microfone fica ligada. NÃO valida a detecção: a saída muda não volta ao microfone falso (o resultado pode ser qualquer um dos válidos). Depois apaga o que guardou.
  const diagRodou = await av(`(async () => {
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const faixas = [];
    const pedir = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => { const s = await pedir(c); faixas.push(...s.getTracks()); return s; };
    document.getElementById('diag-rodar').click();
    let respondeu = false;
    for (let i = 0; i < 400 && !document.getElementById('diag-resultado'); i++) {
      const sim = document.querySelector('#diag-pergunta ~ .resposta .primario');
      if (sim && !respondeu) { sim.click(); respondeu = true; }
      await espera(100);
    }
    navigator.mediaDevices.getUserMedia = pedir;
    const resultado = document.getElementById('diag-resultado');
    if (!resultado) return { terminou: false };
    resultado.querySelector('.arquivo summary').click();
    await espera(100);
    let arquivo = null;
    try { arquivo = JSON.parse(resultado.querySelector('.arquivo pre').textContent); } catch { /* fica null */ }
    const r = arquivo?.relatorios?.[0];
    const apagar = resultado.querySelector(':scope > button:last-of-type'); // o último botão direto é o Apagar (o Compartilhar vem antes)
    apagar.click(); await espera(50); apagar.click(); await espera(100);
    return { terminou: true, respondeu, formato: arquivo?.formato, musica: r?.musica?.resultado ?? null, laco: r?.laco?.resultado ?? null, veredito: r?.veredito ?? null, faixas: faixas.length, vivas: faixas.filter((t) => t.readyState === 'live').length, guardado: localStorage.getItem('diagnostico.relatorios') };
  })()`);
  confere(diagRodou.terminou && diagRodou.respondeu && diagRodou.formato === 'bibliotecamusical-diagnostico/3' && ['detectada', 'parcial', 'nao', 'inconclusivo', 'pulado', 'erro'].includes(diagRodou.musica) && ['ok', 'nao_tocou', 'nao_gravou', 'gravou_mudo', 'gravou_sem_nota', 'detector_nao_reconheceu', 'inconclusivo', 'pulado', 'erro'].includes(diagRodou.laco) && diagRodou.faixas >= 1 && diagRodou.vivas === 0 && !diagRodou.guardado,
    `Ajustes: "Rodar teste" termina, o arquivo é /3 com musica e laco de resultado válido, nenhuma faixa do microfone fica ligada e apagar limpa o que foi guardado: ${JSON.stringify(diagRodou)}`);
  // O aviso longo do Diagnóstico de som fica atrás do ⓘ (aria-expanded/aria-controls) e o botão de rodar ocupa a largura toda do cartão.
  const diagInfo = await av(`(async () => {
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const c = document.getElementById('cartao-diagnostico');
    const i = c.querySelector('button.info');
    const rodar = document.getElementById('diag-rodar');
    const antes = { aberto: i.getAttribute('aria-expanded'), texto: !!document.getElementById('diag-info'), controla: i.getAttribute('aria-controls') };
    const pai = rodar.parentElement, est = getComputedStyle(pai); const util = pai.clientWidth - parseFloat(est.paddingLeft) - parseFloat(est.paddingRight);
    const larguraCheia = Math.abs(rodar.getBoundingClientRect().width - util) < 2;
    i.click(); await espera(100);
    const aberto = { aberto: i.getAttribute('aria-expanded'), texto: !!document.getElementById('diag-info'), controla: i.getAttribute('aria-controls') };
    i.click(); await espera(100);
    return { antes, aberto, fechado: !document.getElementById('diag-info'), larguraCheia, util, largura: rodar.getBoundingClientRect().width };
  })()`);
  confere(diagInfo.antes.aberto === 'false' && !diagInfo.antes.texto && !diagInfo.antes.controla && diagInfo.aberto.aberto === 'true' && diagInfo.aberto.texto && diagInfo.aberto.controla === 'diag-info' && diagInfo.fechado && diagInfo.larguraCheia,
    `Ajustes: o ⓘ do Diagnóstico de som abre e fecha o aviso longo e "Rodar teste" tem a largura toda: ${JSON.stringify(diagInfo)}`);
  const saida2 = await av(`localStorage.getItem('prefs.saida-audio')`);
  confere(saida2 === '{}', `voltar ao automático apaga a escolha guardada: ${saida2}`);

  // ---- Baixar partituras só depois do hinário completo: com só o pacote de exemplo o botão fica desabilitado e a tela explica o motivo ----
  const semPartiturasAntes = await av(`sessionStorage.getItem('e2e-sem-partituras')`);
  const botoesDeBaixar = () => av(`(() => { const linhas = [...document.querySelectorAll('#conteudo .pacote')]; const acha = (txt) => linhas.find((l) => new RegExp(txt, 'i').test(l.querySelector('strong')?.textContent ?? ''));
    const bt = (l) => l ? [...l.querySelectorAll('button')].find((b) => /Download|Baixar|Descargar/i.test(b.textContent)) : null;
    const h = bt(acha('hymnal|hinário|himnario')), p = document.querySelector('#partituras .pacote input[type=checkbox]');
    return { hinario: h ? !h.disabled : null, partituras: p ? !p.disabled : null, aviso: !!document.getElementById('partituras-precisa-hinario') }; })()`);
  await av(`sessionStorage.setItem('e2e-sem-partituras', '1'); sessionStorage.setItem('e2e-exemplo', '1'); 1`);
  await irParaAjustes(AJ);
  await av(`document.querySelector('#conteudo summary').click(); 1`);
  await dormir(400);
  const semHinario = await botoesDeBaixar();
  // OFF-006: o resumo do cartão (visível com ele fechado) acompanha o download do hinário. O `fetch` fica pendurado, então a fase "baixando" dura.
  await av(`sessionStorage.setItem('e2e-download-pendurado', '1'); 1`);
  await av(`(() => { const l = [...document.querySelectorAll('#conteudo .pacote')].find((e) => /hymnal|hinário|himnario/i.test(e.querySelector('strong')?.textContent ?? '')); [...l.querySelectorAll('button')].find((b) => /Download|Baixar|Descargar/i.test(b.textContent)).click(); return 1; })()`);
  await dormir(500);
  const resumoBaixando = await av(`document.querySelector('#conteudo summary')?.textContent.replace(/\\s+/g, ' ').trim()`);
  confere(/Downloading|Baixando|Descargando/i.test(resumoBaixando ?? ""), `o resumo do cartão Conteúdo mostra o download do hinário em andamento: "${resumoBaixando}"`);
  confere(semHinario.hinario === true && semHinario.partituras === false && semHinario.aviso, `só com o pacote de exemplo: o Baixar do hinário vale e o das partituras fica desabilitado, com o aviso do motivo: ${JSON.stringify(semHinario)}`);
  // Com o pacote de exemplo E as partituras embutidas (o Rust as lista em `partituras`): o card diz "embutidas", não oferece Remover (não há o que apagar) e o Baixar segue desabilitado.
  await av(`sessionStorage.removeItem('e2e-sem-partituras'); 1`);
  await irParaAjustes(AJ);
  await av(`(() => { const s = document.querySelector('#conteudo summary'); if (!s.parentElement.open) s.click(); return 1; })()`); // o cartão pode já estar aberto (lembrado)
  await dormir(400);
  const embutidas = await av(`(() => { const c = document.querySelector('#partituras'); return { texto: c?.innerText ?? '', remover: [...(c?.querySelectorAll('button') ?? [])].filter((b) => /Remove|Remover|Quitar/i.test(b.textContent)).length, baixar: [...(c?.querySelectorAll('input[type=checkbox]') ?? [])].filter((b) => !b.disabled).length }; })()`);
  confere(/Built into the example|Embutidas|Incluidas/i.test(embutidas.texto) && embutidas.remover === 0 && embutidas.baixar === 0, `exemplo com partituras embutidas: o card diz "embutidas", sem Remover e com o Baixar desabilitado: ${JSON.stringify(embutidas)}`);
  await av(`sessionStorage.setItem('e2e-sem-partituras', '1'); 1`);
  await av(`sessionStorage.removeItem('e2e-exemplo'); sessionStorage.removeItem('e2e-download-pendurado'); 1`);
  await irParaAjustes(AJ);
  await av(`document.querySelector('#conteudo summary').click(); 1`);
  await dormir(400);
  const comHinario = await botoesDeBaixar();
  confere(comHinario.partituras === true && !comHinario.aviso, `com o hinário instalado o Baixar das partituras vale e o aviso some: ${JSON.stringify(comHinario)}`);
  // OFF-004: enquanto outro conteúdo é instalado, remover o hinário ou as partituras fica desabilitado (e volta ao normal quando acaba).
  await av(`sessionStorage.removeItem('e2e-sem-partituras'); 1`);
  await irParaAjustes(AJ);
  await av(`document.querySelector('#conteudo summary').click(); 1`);
  await dormir(400);
  await av(`(() => { const g = document.getElementById('partituras-gerenciar'); if (g?.getAttribute('aria-expanded') === 'false') g.click(); return 1; })()`);
  await dormir(300);
  const botoesDeRemover = () => av(`[...document.querySelectorAll('#conteudo .pacote button')].filter((b) => /Remove|Remover|Quitar/i.test(b.textContent)).map((b) => b.disabled)`);
  const livres = await botoesDeRemover();
  await av(`import('/src/lib/instalando.svelte.ts').then((m) => { window.__instalando = m.instalando; m.instalando.ocupar(); return 1; })`);
  await dormir(300);
  const travados = await botoesDeRemover();
  await av(`window.__instalando.liberar(); 1`);
  await dormir(300);
  const soltos = await botoesDeRemover();
  confere(livres.length === 2 && livres.every((d) => d === false) && travados.length === 2 && travados.every((d) => d === true) && soltos.every((d) => d === false), `Remover (hinário e partituras) fica desabilitado durante uma instalação e volta depois: ${JSON.stringify({ livres, travados, soltos })}`);
  // UX-008: remover as partituras pede a confirmação na própria linha (o mesmo desenho do hinário); Cancelar não apaga e devolve o foco a Remover.
  const linhaDePartituras = `document.querySelector('#partituras .pacote')`; // a linha do Dó, a primeira (a única instalada neste teste)
  const botaoRemoverDaLinha = `[...(${linhaDePartituras}).querySelectorAll('button')].find((b) => /Remove|Remover|Quitar/i.test(b.textContent))`;
  const removidasAntes = await av(`window.__removeu ?? 0`);
  await av(`(${botaoRemoverDaLinha}).click(); 1`);
  await dormir(300);
  const pedeRemover = await av(`(() => { const l = ${linhaDePartituras}; const d = l.querySelector('.confirma[role="alertdialog"]'); return { dialogo: !!d, titulo: d?.querySelector('h3')?.textContent ?? '', foco: document.activeElement?.textContent.trim() ?? '', removidas: window.__removeu ?? 0 }; })()`);
  confere(pedeRemover.dialogo && /Cancel|Cancelar/.test(pedeRemover.foco) && pedeRemover.removidas === removidasAntes, `Remover as partituras só pede a confirmação na linha (foco em Cancelar, nada apagado): ${JSON.stringify(pedeRemover)}`);
  await av(`(() => { const d = (${linhaDePartituras}).querySelector('.confirma'); [...d.querySelectorAll('button')].find((b) => /Cancel|Cancelar/.test(b.textContent)).click(); return 1; })()`);
  await dormir(300);
  const cancelado = await av(`(() => ({ dialogo: !!(${linhaDePartituras}).querySelector('.confirma'), foco: document.activeElement?.textContent.trim() ?? '', removidas: window.__removeu ?? 0 }))()`);
  confere(!cancelado.dialogo && /Remove|Remover|Quitar/i.test(cancelado.foco) && cancelado.removidas === removidasAntes, `Cancelar fecha a pergunta, não apaga e devolve o foco a Remover: ${JSON.stringify(cancelado)}`);
  await av(`(${botaoRemoverDaLinha}).click(); 1`);
  await dormir(300);
  await av(`(${linhaDePartituras}).querySelector('.confirma .perigo').click(); 1`);
  await dormir(500);
  const confirmado = await av(`window.__removeu ?? 0`);
  confere(confirmado === removidasAntes + 1, `confirmando, as partituras são removidas: ${confirmado} (antes ${removidasAntes})`);
  const focoAposConfirmar = await av(`document.activeElement === document.body ? 'body' : (document.activeElement?.tagName ?? '')`);
  confere(focoAposConfirmar !== "body", `depois de confirmar a remoção o foco não se perde no <body> (vai para o que sobrou na linha): ${focoAposConfirmar}`);
  await av(`sessionStorage.removeItem('e2e-sem-partituras'); 1`);
  // PERS-001: se o conteúdo instalado não carrega, Ajustes oferece o Remover (volta ao exemplo) e o erro some depois.
  await av(`sessionStorage.setItem('e2e-falha-carga', '1'); 1`);
  await irParaAjustes(AJ);
  await av(`document.querySelector('#conteudo summary').click(); 1`);
  await dormir(500);
  const comErro = await av(`(() => { const l = [...document.querySelectorAll('#conteudo .pacote')].find((e) => /hymnal|hinário|himnario/i.test(e.querySelector('strong')?.textContent ?? '')); const b = l && [...l.querySelectorAll('button')].find((x) => /Remove|Remover|Quitar/i.test(x.textContent)); return { remover: !!b, erro: document.getElementById('conteudo')?.textContent.includes('falha simulada') ?? false }; })()`);
  confere(comErro.remover && comErro.erro, `com a carga do conteúdo falhando, Ajustes mostra o erro e oferece o Remover do hinário: ${JSON.stringify(comErro)}`);
  await av(`(() => { const l = [...document.querySelectorAll('#conteudo .pacote')].find((e) => /hymnal|hinário|himnario/i.test(e.querySelector('strong')?.textContent ?? '')); [...l.querySelectorAll('button')].find((x) => /Remove|Remover|Quitar/i.test(x.textContent)).click(); return 1; })()`);
  await dormir(300);
  await av(`document.querySelector('.confirma .perigo').click(); 1`);
  await dormir(600);
  const aposRemover = await av(`({ erro: document.getElementById('conteudo')?.textContent.includes('falha simulada') ?? false, flag: sessionStorage.getItem('e2e-falha-carga') })`);
  confere(!aposRemover.erro && aposRemover.flag === null, `depois do Remover o erro de carga some e o app volta ao exemplo: ${JSON.stringify(aposRemover)}`);
  await av(`sessionStorage.removeItem('e2e-exemplo'); sessionStorage.setItem('e2e-sem-partituras', '1'); 1`);
  await av(`${semPartiturasAntes === null ? "sessionStorage.removeItem('e2e-sem-partituras')" : `sessionStorage.setItem('e2e-sem-partituras', '${semPartiturasAntes}')`}; 1`);

  // ---- Nomes das notas (Ajustes, cartão "Notas e oitavas", à parte do Idioma desde a I-65) e o hino que toca na lista ----
  await irParaAjustes(AJ);
  await av(`document.querySelector('#cartao-notas summary').click(); 1`);
  await dormir(300);
  await av(`localStorage.removeItem('notacao'); 1`);
  await av(`document.querySelector('input[name="notacao"][value="silabas"]').click(); 1`);
  await dormir(300);
  const not1 = await av(`({ salvo: localStorage.getItem('notacao'), marcada: document.querySelector('input[name="notacao"]:checked')?.value })`);
  confere(not1.salvo === 'silabas' && not1.marcada === 'silabas', `Ajustes: a opção dos nomes das notas (sílabas) é lembrada: ${JSON.stringify(not1)}`);
  // O resumo do cartão fechado mostra a escrita em uso: com sílabas e a numeração científica, "Dó, Ré, Mi · Dó4" (mesmo com a interface em inglês).
  const resumoNotas = await av(`document.querySelector('#cartao-notas summary .resumo')?.textContent.trim()`);
  confere(resumoNotas === 'Dó, Ré, Mi · Dó4', `Ajustes: o resumo do cartão Notas e oitavas mostra a escrita em uso: "${resumoNotas}"`);
  // "Automático" é só um ícone (ganha largura), mas continua com nome acessível e sem texto visível; vale para os nomes das notas e para a saída de áudio.
  const autoIcone = await av(`['notacao:auto', 'modo-saida:automatico'].map((x) => { const [n, v] = x.split(':'); const i = document.querySelector('input[name="' + n + '"][value="' + v + '"]'); const l = i?.closest('label'); return { x, nome: (i?.getAttribute('aria-label') || '').length > 0, svg: !!l?.querySelector('svg'), semTexto: (l?.innerText || '').trim() === '', dica: (l?.querySelector('span')?.title || '').length > 0 }; })`);
  confere(autoIcone.every((o) => o.nome && o.svg && o.semTexto && o.dica), `Ajustes: o Automático dos nomes das notas e da saída de áudio é só ícone, com nome acessível e dica: ${JSON.stringify(autoIcone)}`);
  await irParaInicio();
  const lista1 = await av(`document.querySelector('li > a small')?.textContent.trim()`);
  confere(lista1 === 'Si♭ major', `a tonalidade na lista segue a escolha (sílabas, mesmo com a interface em inglês): "${lista1}"`);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(500);
  const rotulos = await av(`[...document.querySelectorAll('#painel-afinador .grande, #painel-afinador summary')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())`);
  confere(rotulos.some((x) => /^Lá4 · 440 Hz/.test(x)) && rotulos.some((x) => /Dó4/.test(x)), `Afinador com os nomes em sílabas: ${JSON.stringify(rotulos)}`);
  // Numeração das oitavas: na científica os 440 Hz são o Lá4; escolhendo a convenção Yamaha ("c3") passam a ser o Lá3 (a nota é a mesma, só muda o número). Volta para c4 no fim.
  await irParaAjustes(AJ);
  await av(`document.querySelector('input[name="oitavas"][value="c3"]').click(); 1`);
  await dormir(300);
  const oit1 = await av(`({ salvo: localStorage.getItem('oitavas'), marcada: document.querySelector('input[name="oitavas"]:checked')?.value })`);
  confere(oit1.salvo === 'c3' && oit1.marcada === 'c3', `Ajustes: a numeração das oitavas (Yamaha) é lembrada: ${JSON.stringify(oit1)}`);
  await irParaInicio();
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(500);
  const rotulosC3 = await av(`[...document.querySelectorAll('#painel-afinador .grande, #painel-afinador summary')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())`);
  confere(rotulosC3.some((x) => /^Lá3 · 440 Hz/.test(x)) && rotulosC3.some((x) => /Dó3/.test(x)), `Afinador com a numeração Yamaha: o Lá de 440 Hz é o Lá3: ${JSON.stringify(rotulosC3)}`);
  // O texto de estado "Tocando Lá…" também segue a numeração (tinha o 4 fixo no código): com Yamaha diz Lá3.
  await av(`(() => { const b = document.querySelector('#painel-afinador .tocar-la'); if (b.getAttribute('data-ativo') !== 'true') b.click(); return 1; })()`);
  await dormir(500);
  const tocandoC3 = await av(`[...document.querySelectorAll('#painel-afinador [role="status"]')].map((e) => e.textContent.trim()).join(' | ')`);
  await av(`(() => { const b = document.querySelector('#painel-afinador .tocar-la'); if (b.getAttribute('data-ativo') === 'true') b.click(); return 1; })()`); // para
  confere(/Lá3/.test(tocandoC3 ?? '') && !/Lá4/.test(tocandoC3 ?? ''), `Afinador com a numeração Yamaha: o texto "Tocando…" do Lá diz Lá3 (e não o 4 fixo): ${JSON.stringify(tocandoC3)}`);
  await irParaAjustes(AJ);
  await av(`document.querySelector('input[name="oitavas"][value="c4"]').click(); 1`);
  await dormir(300);
  await av(`localStorage.setItem('notacao', 'letras'); 1`);
  await irParaInicio();
  const lista2 = await av(`document.querySelector('li > a small')?.textContent.trim()`);
  confere(lista2 === 'B♭ major', `com letras, a tonalidade vira B♭ major: "${lista2}"`);
  await av(`localStorage.removeItem('notacao'); 1`);
  await irParaInicio();
  const lista3 = await av(`document.querySelector('li > a small')?.textContent.trim()`);
  confere(lista3 === 'B♭ major', `automático com a interface em inglês usa letras: "${lista3}"`);

  // O hino que toca (ou está pausado) leva a borda de destaque e um ícone na lista; os outros não.
  const semMarca = await av(`({ tocando: document.querySelectorAll('li > a.tocando').length, pausado: document.querySelectorAll('li > a.pausado').length })`);
  confere(semMarca.tocando === 0 && semMarca.pausado === 0, `sem nada tocando, nenhum hino da lista tem a borda de destaque: ${JSON.stringify(semMarca)}`);
  await av(`document.querySelector('li > a').click(); 1`); // navegação do próprio app: a música não para ao voltar
  for (let fim = Date.now() + 15000; Date.now() < fim && !(await av(`!!document.querySelector('#painel-ouvir')`)); ) await dormir(250);
  await av(`document.querySelector('#painel-ouvir button.tocar').click(); 1`);
  await dormir(1200);
  await av(`history.back(); 1`);
  for (let fim = Date.now() + 15000; Date.now() < fim && !(await av(`!!document.querySelector('li > a')`)); ) await dormir(250);
  await dormir(500);
  const toc = await av(`(() => { const a = document.querySelector('li > a.tocando'); if (!a) return null; return { icone: !!a.querySelector('.estado svg'), leitor: a.querySelector('.estado .so-leitor')?.textContent.trim(), borda: getComputedStyle(a).borderColor, acento: getComputedStyle(document.documentElement).getPropertyValue('--acento').trim() }; })()`);
  confere(toc && toc.icone && /Playing/.test(toc.leitor ?? '') && toc.borda !== 'rgba(0, 0, 0, 0)', `o hino que toca leva a borda de destaque, o ícone e o aviso para o leitor de tela: ${JSON.stringify(toc)}`);
  await av(`document.querySelector('.mini .acao')?.click(); 1`); // pausa pelo miniplayer
  await dormir(500);
  const paus = await av(`(() => { const a = document.querySelector('li > a.pausado'); return a ? { leitor: a.querySelector('.estado .so-leitor')?.textContent.trim(), tocando: !!document.querySelector('li > a.tocando') } : null; })()`);
  confere(paus && /Paused/.test(paus.leitor ?? '') && !paus.tocando, `pausado, a lista mostra o hino com a marca de pausa (e não mais a de tocando): ${JSON.stringify(paus)}`);
  // O último hino aberto (I-17): a lista o marca com um anel próprio e aria-current e o número fica guardado no aparelho. O atalho "Continuar de onde parou" só aparece quando a linha NÃO está à vista:
  // aqui ela está (é a primeira da lista), então o atalho não aparece; numa tela baixa, com o último hino lá embaixo, ele aparece e leva ao hino.
  const ult = await av(`(() => { const a = document.querySelector('li > a.ultimo'); const c = document.querySelector('a.continuar'); return { lista: a?.getAttribute('href') ?? null, atual: a?.getAttribute('aria-current') ?? null, continuar: c?.getAttribute('href') ?? null, anel: a ? getComputedStyle(a).boxShadow : '', unico: document.querySelectorAll('li > a.ultimo').length, guardado: localStorage.getItem('prefs.ultimo-hino') }; })()`);
  confere(ult.lista !== null && ult.continuar === null && ult.atual === 'true' && ult.unico === 1 && /rgb/.test(ult.anel) && `/hino/${ult.guardado}` === ult.lista, `o último hino aberto fica marcado na lista (anel e aria-current), sem o atalho "Continuar" porque a linha já está à vista, e o número guardado: ${JSON.stringify(ult)}`);
  const cv = await av(`(() => { const li = document.querySelector('#painel-hinos li'); const s = li && getComputedStyle(li); return { visibilidade: s?.contentVisibility ?? null, reserva: s?.containIntrinsicBlockSize ?? null, linhas: document.querySelectorAll('#painel-hinos li').length }; })()`);
  const anel = await av(`(() => { const a = document.querySelector('#painel-hinos li > a.ultimo'); const li = a?.parentElement; if (!a || !li) return null; const ra = a.getBoundingClientRect(), rl = li.getBoundingClientRect(); return { cima: ra.top - rl.top, baixo: rl.bottom - ra.bottom, esq: ra.left - rl.left, dir: rl.right - ra.right }; })()`);
  confere(anel !== null && Object.values(anel).every((v) => v >= 6), `lista de hinos: a folga do li (6 px por fora do cartão) cobre o anel dourado do último hino e o anel de foco do teclado (até 6 px no alto contraste), que a contenção de pintura do content-visibility cortaria: ${JSON.stringify(anel)}`);
  confere(cv.visibilidade === 'auto' && /auto/.test(cv.reserva ?? '') && cv.linhas > 0, `lista de hinos: as linhas fora da tela não custam layout (content-visibility: auto, com tamanho de reserva) e seguem todas no DOM: ${JSON.stringify(cv)}`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 260, deviceScaleFactor: 1, mobile: true });
  await av(`window.__antesDoReload = 1; localStorage.setItem('prefs.ultimo-hino', document.querySelector('li:last-child > a').getAttribute('href').split('/').pop()); location.reload(); 1`);
  let recarregou = false;
  for (let fim = Date.now() + 15000; Date.now() < fim && !(recarregou = await av(`!window.__antesDoReload && !!document.querySelector('#painel-hinos li > a.ultimo')`)); ) await dormir(250);
  confere(recarregou, "a lista recarregou depois do reload (o documento novo, e não o antigo)");
  await dormir(600);
  const baixo = await av(`(() => { const c = document.querySelector('a.continuar'); const a = document.querySelector('li > a.ultimo'); const r = a?.getBoundingClientRect(); return { continuar: c?.getAttribute('href') ?? null, lista: a?.getAttribute('href') ?? null, foraDaTela: r ? r.bottom > window.innerHeight : null }; })()`);
  confere(baixo.continuar !== null && baixo.continuar === baixo.lista && baixo.foraDaTela === true, `com o último hino fora da tela, o atalho "Continuar de onde parou" aparece e leva a ele: ${JSON.stringify(baixo)}`);
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await irParaInicio();

  await irParaAjustes(AJ);
  await av(`document.querySelector('#conteudo summary').click(); 1`);
  await dormir(300);
  const linhaHinario = await av(`(() => { const l = [...document.querySelectorAll('#conteudo .pacote')].find((e) => /hymns|hinos|himnos/i.test(e.querySelector('.meta')?.textContent ?? '')); return { achou: !!l, detalhe: l?.querySelector('.meta')?.textContent.trim() ?? null, remover: l?.querySelector('button')?.textContent.trim() ?? null }; })()`);
  confere(linhaHinario.achou && /Installed/.test(linhaHinario.detalhe ?? "") && linhaHinario.remover === 'Remove', `Ajustes → Conteúdo: o hinário aparece como uma linha de pacote (instalado, com Remover): ${JSON.stringify(linhaHinario)}`);
  await av(`document.querySelector('#conteudo summary').click(); 1`);
  await dormir(200);
  await irParaAjustes(AJ);
  await av(`localStorage.removeItem('prefs.ajustes'); 1`);
  await irParaAjustes(AJ);
  const aj0 = await estadoCartoes();
  confere(aj0.aparencia === false && aj0.idioma === false && aj0.conteudo === false && aj0.salvo === null, `Ajustes: sem nada salvo, todos os cartões começam fechados: ${JSON.stringify(aj0)}`);
  await av(`document.querySelector('#cartao-aparencia summary').click(); 1`); // a pessoa abre a Aparência
  await dormir(300);
  await irParaAjustes(AJ); // fecha e abre a tela
  const aj1 = await estadoCartoes();
  confere(aj1.aparencia === true && aj1.idioma === false && aj1.conteudo === false && aj1.salvo === '{"aparencia":true,"idioma":false,"conteudo":false}', `Ajustes: o cartão que a pessoa abriu continua aberto ao voltar: ${JSON.stringify(aj1)}`);
  await av(`document.querySelector('#cartao-aparencia summary').click(); 1`); // fecha de novo
  await dormir(300);
  await irParaAjustes(AJ);
  const aj2 = await estadoCartoes();
  confere(aj2.aparencia === false && aj2.salvo === '{"aparencia":false,"idioma":false,"conteudo":false}', `Ajustes: fechar também é lembrado: ${JSON.stringify(aj2)}`);
  await av(`localStorage.setItem('prefs.ajustes', '{"aparencia":"sim","idioma":7,"conteudo":null}'); 1`);
  await irParaAjustes(AJ);
  const aj3 = await estadoCartoes();
  confere(aj3.aparencia === false && aj3.idioma === false && aj3.conteudo === false, `Ajustes: valor ruim guardado volta ao padrão (tudo fechado): ${JSON.stringify(aj3)}`);

  // Acordeão (como nas outras telas): abrir um cartão de Ajustes fecha os outros, e o que fica lembrado acompanha.
  await av(`localStorage.removeItem('prefs.ajustes'); 1`);
  await irParaAjustes(AJ);
  const todosAbertos = () => av(`[...document.querySelectorAll('main details.cartao')].filter((d) => d.open).map((d) => d.id || d.querySelector('h2').textContent.trim())`);
  await av(`document.querySelector('#cartao-aparencia summary').click(); 1`);
  await dormir(300);
  await av(`document.querySelector('#cartao-idioma summary').click(); 1`);
  await dormir(300);
  const acordeao1 = { abertos: await todosAbertos(), ...(await estadoCartoes()) };
  await av(`document.querySelector('#cartao-saida summary').click(); 1`);
  await dormir(300);
  const acordeao2 = { abertos: await todosAbertos(), ...(await estadoCartoes()) };
  await av(`document.querySelector('#cartao-idioma summary').click(); 1`); // volta ao Idioma (lembrado)
  await dormir(300);
  await av(`document.querySelector('#cartao-diagnostico summary').click(); 1`); // um cartão que não é lembrado fecha o Idioma: o salvo tem de acompanhar
  await dormir(300);
  const acordeao2b = await estadoCartoes();
  await av(`localStorage.setItem('prefs.ajustes', '{"aparencia":true,"idioma":true,"conteudo":true}'); 1`);
  await irParaAjustes(AJ);
  const acordeao3 = { abertos: await todosAbertos() };
  confere(acordeao1.abertos.length === 1 && acordeao1.abertos[0] === 'cartao-idioma' && acordeao1.aparencia === false && acordeao1.salvo === '{"aparencia":false,"idioma":true,"conteudo":false}'
    && acordeao2.abertos.length === 1 && acordeao2.abertos[0] === 'cartao-saida' && acordeao2.idioma === false && acordeao2.salvo === '{"aparencia":false,"idioma":false,"conteudo":false}'
    && acordeao2b.idioma === false && acordeao2b.salvo === '{"aparencia":false,"idioma":false,"conteudo":false}' && acordeao3.abertos.length <= 1,
    `Ajustes: abrir um cartão fecha os outros (acordeão), a lembrança acompanha e um estado antigo com vários abertos fica com no máximo um: ${JSON.stringify({ acordeao1, acordeao2, acordeao2b, acordeao3 })}`);
  await av(`localStorage.removeItem('prefs.ajustes'); 1`);

  // O link da aba Partitura: abre o Conteúdo, rola até as partituras e NÃO grava essa abertura. (O bloco tem 7 instrumentos e passa da altura da tela: o que importa é
  // o título dele estar no topo, com folga de alguns pixels para o ajuste de layout que ainda acontece depois da rolagem.)
  await av(`localStorage.removeItem('prefs.ajustes'); 1`);
  await irParaAjustes(`${AJ}?abrir=partituras`);
  const viaLink = await av(`(() => { const c = document.getElementById('partituras'); const r = c.getBoundingClientRect(); return { conteudo: document.getElementById('conteudo').open, visivel: r.top >= -40 && r.top < window.innerHeight && r.height > 0, topo: Math.round(r.top), lista: !!document.getElementById('partituras-lista'), salvo: localStorage.getItem('prefs.ajustes') }; })()`);
  confere(viaLink.conteudo === true && viaLink.visivel === true && viaLink.lista === true && viaLink.salvo === null, `Ajustes pelo link da aba Partitura: o Conteúdo abre, a lista de instrumentos já vem aberta, as partituras ficam à vista e nada é gravado: ${JSON.stringify(viaLink)}`);
  await irParaAjustes(AJ);
  const semLink = await estadoCartoes();
  confere(semLink.conteudo === false, `Ajustes sem o parâmetro: o Conteúdo volta a abrir fechado (a abertura pelo link não ficou): ${JSON.stringify(semLink)}`);
  // Se a pessoa fecha o Conteúdo depois de chegar pelo link, aí sim é uma escolha dela e é lembrada.
  await irParaAjustes(`${AJ}?abrir=partituras`);
  await av(`document.querySelector('#conteudo summary').click(); 1`);
  await dormir(300);
  const fechouDepois = await estadoCartoes();
  confere(fechouDepois.conteudo === false && fechouDepois.salvo === '{"aparencia":false,"idioma":false,"conteudo":false}', `Ajustes: fechar o Conteúdo depois de chegar pelo link é lembrado: ${JSON.stringify(fechouDepois)}`);
  await av(`localStorage.removeItem('prefs.ajustes'); 1`);
  // ---- Acessibilidade: o título de cada cartão é um título (heading) na ÁRVORE DE ACESSIBILIDADE, e o summary segue sendo o botão que abre e fecha ----
  const titulosNaArvore = async () => {
    await enviar("Accessibility.enable");
    const r = await enviar("Accessibility.getFullAXTree");
    const nos = r.result.nodes.filter((x) => !x.ignored);
    return {
      titulos: nos.filter((x) => x.role?.value === "heading").map((x) => `${x.name?.value}:${x.properties?.find((p) => p.name === "level")?.value?.value}`),
      // Cartões num acordeão (`name`) aparecem como DisclosureTriangleGrouped: o mesmo botão expansível (expanded, foco, nome), só com o papel do grupo.
      botoes: nos.filter((x) => x.role?.value === "DisclosureTriangle" || x.role?.value === "DisclosureTriangleGrouped").map((x) => x.name?.value),
    };
  };
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('aba-afinador')`)); ) await dormir(250);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(600);
  const axAfinador = await titulosNaArvore();
  confere(axAfinador.titulos.some((t) => /^(Another note|Outra nota|Otra nota):2$/.test(t)) && axAfinador.botoes.some((b) => /Another note|Outra nota|Otra nota/.test(b)), `Afinador: "Outra nota" é um título de nível 2 e também o botão que abre o cartão (árvore de acessibilidade): ${JSON.stringify(axAfinador)}`);
  // "Qual nota é essa?": 12 botões de tonalidade só com a nota (Dó a Si), e embaixo a lista dos instrumentos do tom escolhido (só nos 4 tons que têm lista), em até 3 colunas (2 no celular em pé, 3 deitado).
  await av(`document.querySelector('#painel-afinador details:has(.instrumentos) summary')?.click(); 1`);
  await dormir(300);
  const tons = await av(`[...document.querySelectorAll('.instrumentos .tonalidades label')].map((l) => l.textContent.trim())`);
  confere(JSON.stringify(tons) === JSON.stringify(["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"]), `Afinador: os 12 botões de tonalidade mostram só a nota (Dó a Si): ${JSON.stringify(tons)}`);
  const listaDoTom = async (nome) => {
    await av(`document.querySelector('.instrumentos input[value="${nome}"]').click(); 1`);
    await dormir(200); // a tela troca a lista depois do clique
    return av(`[...document.querySelectorAll('.lista-instrumentos li')].map((l) => l.textContent.trim())`);
  };
  const emSi = await listaDoTom("2");
  confere(emSi.some((x) => /trumpet/i.test(x)) && emSi.some((x) => /clarinet/i.test(x)) && !emSi.some((x) => /^piano$/i.test(x)), `Afinador: escolher Si♭ lista os instrumentos em Si♭ (trompete, clarinete...): ${JSON.stringify(emSi)}`);
  // "Outra nota" é o som real (concerto): com um instrumento que transpõe, o cartão avisa (AFN-001); em Dó, não.
  const somReal = () => av(`(() => { const c = document.querySelector('#painel-afinador details'); const estava = c.open; if (!estava) c.querySelector('summary').click(); return new Promise((r) => setTimeout(() => { const v = !!document.getElementById('linha-som-real'); if (!estava) c.querySelector('summary').click(); r(v); }, 200)); })()`);
  const somRealEmSi = await somReal();
  // Com "Outra nota" ABERTO, trocar o instrumento em "Qual nota é essa?" atualiza o aviso na hora (sem fechar e abrir o cartão).
  const aoVivo = await av(`(async () => { const c = document.querySelector('#painel-afinador details'); if (!c.open) c.querySelector('summary').click(); const espera = () => new Promise((r) => setTimeout(r, 250)); document.querySelector('.instrumentos input[value="0"]').click(); await espera(); const emDo = !!document.getElementById('linha-som-real'); document.querySelector('.instrumentos input[value="2"]').click(); await espera(); const emSi = !!document.getElementById('linha-som-real'); c.querySelector('summary').click(); return { emDo, emSi }; })()`);
  confere(aoVivo.emDo === false && aoVivo.emSi === true, `Afinador: com "Outra nota" aberto, trocar o instrumento atualiza o aviso do som real na hora: ${JSON.stringify(aoVivo)}`);
  const emFa = await listaDoTom("7");
  confere(emFa.length === 2 && emFa.some((x) => /^(french )?horn$/i.test(x)), `Afinador: em Fá só a trompa e o corne inglês: ${JSON.stringify(emFa)}`);
  const emDo = await listaDoTom("0");
  const somRealEmDo = await somReal();
  confere(somRealEmSi === true && somRealEmDo === false, `Afinador: com o instrumento em Si♭ o cartão "Outra nota" diz que é o som real (concerto); em Dó não diz: ${JSON.stringify({ somRealEmSi, somRealEmDo })}`);
  confere(emDo.some((x) => /^piano$/i.test(x)) && emDo.some((x) => /^voice$/i.test(x)), `Afinador: em Dó (concerto) a lista traz piano e voz: ${JSON.stringify(emDo)}`);
  const claves = await av(`(async () => { await document.fonts.load('1em Leipzig', '\uE062'); return { fonte: document.fonts.check('1em Leipzig', '\uE062'), itens: [...document.querySelectorAll('.lista-instrumentos li')].filter((l) => l.querySelector('.clave')).map((l) => ({ texto: l.textContent.trim(), glifo: l.querySelector('.clave').textContent.codePointAt(0).toString(16), rotulo: l.querySelector('.clave').getAttribute('aria-label'), familia: getComputedStyle(l.querySelector('.clave')).fontFamily, borda: getComputedStyle(l.querySelector('.clave')).borderTopWidth, alturaDoItem: Math.round(l.getBoundingClientRect().height) })), parenteses: [...document.querySelectorAll('.lista-instrumentos li')].some((l) => /[()]/.test(l.textContent)) }; })()`);
  confere(claves.fonte && claves.itens.length === 2 && claves.itens.every((i) => i.glifo === "e062" && /bass clef/i.test(i.rotulo) && /Leipzig/.test(i.familia) && parseFloat(i.borda) === 0 && i.alturaDoItem < (i.texto === "tuba" ? 36 : 56)) && !claves.parenteses, `Afinador: em Dó, o bombardino e a tuba levam o símbolo da clave de fá (Leipzig) à direita do nome, pequeno e SEM caixa de botão (sem borda, altura de texto), com rótulo para o leitor de tela e sem parênteses: ${JSON.stringify(claves)}`);
  const colunas = () => av(`new Set([...document.querySelectorAll('.lista-instrumentos li')].map((l) => Math.round(l.getBoundingClientRect().left))).size`);
  const emPe = await colunas();
  await enviar("Emulation.setDeviceMetricsOverride", { width: 915, height: 412, deviceScaleFactor: 1, mobile: true });
  await dormir(400);
  const deitado = await colunas();
  await enviar("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await dormir(300);
  confere(emPe === 2 && deitado === 3, `Afinador: a lista de instrumentos tem 2 colunas no celular em pé e 3 deitado: ${JSON.stringify({ emPe, deitado })}`);
  // I-61: uma tonalidade nova (Lá♭, deslocamento 4): sem lista de instrumentos, a linha diz que Dó que soa é Mi♭ que se lê, e a escolha volta depois de recarregar.
  const emLaBemol = await av(`(async () => { document.querySelector('.instrumentos input[value="4"]').click(); await new Promise((r) => setTimeout(r, 250)); return { le: document.querySelector('.instrumentos .le').textContent.trim(), lista: document.querySelectorAll('.lista-instrumentos li').length, salvo: localStorage.getItem('prefs.afinador.instrumento'), altura: Math.round(document.querySelector('.instrumentos .tonalidades label').getBoundingClientRect().height) }; })()`);
  confere(/A♭/.test(emLaBemol.le) && /C4/.test(emLaBemol.le) && /E4/.test(emLaBemol.le) && emLaBemol.lista === 0 && emLaBemol.salvo === "4" && emLaBemol.altura >= 44, `Afinador: em Lá♭ a linha mostra Dó4 que soa e Mi4 que se lê, sem lista de instrumentos, guarda "4", alvo de 44 px ou mais: ${JSON.stringify(emLaBemol)}`);
  await av(`window.__antesDoReload = 1; location.reload(); 1`);
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!window.__antesDoReload && !!document.getElementById('aba-afinador')`)); ) await dormir(250);
  await av(`document.getElementById('aba-afinador').click(); 1`);
  await dormir(600);
  await av(`document.querySelector('#painel-afinador details:has(.instrumentos) summary')?.click(); 1`);
  await dormir(300);
  const instrumentoDepoisDoReload = await av(`({ marcado: document.querySelector('.instrumentos input[type="radio"]:checked')?.value ?? null, le: document.querySelector('.instrumentos .le')?.textContent.trim() ?? '' })`);
  confere(instrumentoDepoisDoReload.marcado === "4" && /E4/.test(instrumentoDepoisDoReload.le), `Afinador: Lá♭ continua escolhido depois de recarregar: ${JSON.stringify(instrumentoDepoisDoReload)}`);
  await av(`document.querySelector('.instrumentos input[value="0"]').click(); 1`);
  await enviar("Page.navigate", { url: `http://127.0.0.1:${PORTA_VITE}/ajustes` });
  for (let fim = Date.now() + 20000; Date.now() < fim && !(await av(`!!document.getElementById('conteudo')`)); ) await dormir(250);
  await dormir(500);
  const axAjustes = await titulosNaArvore();
  const titulosCartoes = axAjustes.titulos.filter((t) => /:2$/.test(t));
  confere(titulosCartoes.length >= 5 && axAjustes.botoes.length >= 5, `Ajustes: os 5 cartões (Aparência, Idioma, Conteúdo, Sobre e Créditos) são títulos de nível 2 e botões na árvore: ${JSON.stringify(axAjustes)}`);
  ws.close();

  // 6. análise: trocas de sílaba antes da pausa
  const trocas = [];
  let ant = null;
  for (const [ms, tr, est] of am) {
    if (ms >= msPausa - 50) break;
    if (tr !== null && tr !== ant) trocas.push({ ms, tr, est });
    ant = tr ?? ant;
  }
  const alvo = [...ESPERADO_VEZ1.map(([tr, b]) => ({ tr, b, est: "1" })), ...ESPERADO_VEZ2.map(([tr, b]) => ({ tr, b: INICIO_VEZ2 + b, est: "2" }))];
  const obs = trocas.slice(0, alvo.length);
  console.log("trocas (ms desde o início da amostragem):", obs.map((o) => `${o.ms} ${o.tr}`).join(" | "));
  console.log("esperado (batidas):", alvo.map((a) => `${a.b} ${a.tr}`).join(" | "));
  confere(obs.length >= 8, `trocas de sílaba observadas até a pausa: ${obs.length} (esperado pelo menos 8)`);
  confere(obs.every((o, i) => o.tr === alvo[i].tr), `sílabas na ordem certa: ${obs.map((o) => o.tr).join(" ")}`);
  confere(obs.every((o, i) => (o.est ?? "").includes(alvo[i].est)), "a estrofe acesa é a 1 na 1ª vez e a 2 na 2ª");
  // O instante da 1ª sílaba inclui o atraso para a música começar a soar (não é o início exato dela), então a referência dos
  // intervalos continua sendo a 2ª troca. O que importa da 1ª é que seja VISTA: a amostragem já estava rodando quando a música começou.
  let maior = 0;
  for (let i = 2; i < obs.length; i++) maior = Math.max(maior, Math.abs(obs[i].ms - obs[i - 1].ms - (alvo[i].b - alvo[i - 1].b) * MS_POR_BATIDA));
  confere(maior <= 120, `maior desvio entre trocas: ${Math.round(maior)} ms (limite 120 ms)`);
  const k = obs.length - 1;
  const deriva = obs[k].ms - obs[1].ms - (alvo[k].b - alvo[1].b) * MS_POR_BATIDA;
  confere(Math.abs(deriva) <= 200, `deriva acumulada em ${k - 1} trocas: ${Math.round(deriva)} ms (limite 200 ms)`);

  console.log(falhas.length === 0 ? "\nE2E do karaokê: OK" : `\nE2E do karaokê: ${falhas.length} falha(s)`);
  return falhas.length === 0 ? 0 : 1;
}

let codigo = 1;
try {
  codigo = await principal();
} catch (e) {
  console.error("erro no teste:", e.message ?? e);
} finally {
  await limpar();
}
process.exit(codigo);
