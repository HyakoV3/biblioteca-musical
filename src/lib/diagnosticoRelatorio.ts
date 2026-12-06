// O relatório do diagnóstico de som (Ajustes): o que o teste guarda e o arquivo .json que a pessoa compartilha. PRIVACIDADE POR CONSTRUÇÃO: `montarRelatorio` copia só campos conhecidos, um a um,
// e só números, textos de uma lista fechada e booleanos; nenhum identificador do aparelho (deviceId, groupId), nenhum nome de dispositivo (label: um fone Bluetooth pode ter o nome da pessoa),
// o userAgent inteiro (traz o build do aparelho) nem amostras de áudio. Nada sai do app sem a folha de compartilhar do sistema.
import type { Acustico, CodigoDoVeredito, EstadoDoContexto, EstadoDoMic, MedidaDoTom, Ouviu } from "./diagnosticoSom";
import type { LacoDoDiagnostico } from "./diagnosticoLacoTipos";
import { laco } from "./diagnosticoRelatorioLaco";
import type { MusicaDoDiagnostico } from "./diagnosticoSomNotas";
import { ACUSTICOS, ESTADOS, ISO, MICS, MODELO, MUSICAS, NOTAS_DA_MUSICA, RESULTADOS, SAIDAS, SO_NUMEROS, VEREDITOS, bool, campo, doConjunto, num, obj, rotulo, type Cru } from "./diagnosticoRelatorioCampos";

export const FORMATO_DO_DIAGNOSTICO = "bibliotecamusical-diagnostico/3"; // /3 (fase 2, I-58): campo `laco`; o /2 (sem ele) segue legível

/** O que se aproveita do userAgent: o modelo, o Android e o Chrome do WebView, sem o build (`Build/TP1A…`), que ajuda a identificar o aparelho. */
export type AparelhoResumido = { modelo: string | null; android: string | null; webview: string | null };

export function resumirUserAgent(ua: unknown): AparelhoResumido {
  const texto = typeof ua === "string" ? ua : "";
  const android = /Android\s+([\d.]+)/.exec(texto)?.[1] ?? null;
  const modelo = /Android\s+[\d.]+;\s*([^;)]+?)(?:\s+Build\/[^;)]*)?\s*[;)]/.exec(texto)?.[1]?.trim() || null;
  const webview = /Chrome\/([\d.]+)/.exec(texto)?.[1] ?? null;
  return { modelo: modelo && modelo.length <= 40 ? modelo : null, android, webview };
}

/** O que o Android diz do áudio (a ponte nativa, quando existe no APK): volume de mídia, mudo, modo, toques. Tudo opcional. */
export type EstadoNativo = {
  volumeMidia: number | null;
  volumeMaximo: number | null;
  mudo: boolean | null;
  /** O `AudioManager.getMode()` (0 normal, 3 em comunicação). */
  modo: number | null;
  tocandoMidia: boolean | null;
  /** Os tipos das saídas conectadas (ex.: "alto-falante", "bluetooth"); nunca os nomes dos aparelhos. */
  saidas: string[];
};

/** A entrada do relatório: o que o teste coletou. Pode trazer campos a mais (inclusive proibidos); `montarRelatorio` só copia os permitidos. */
export type EntradaDoRelatorio = {
  quando: string;
  app: { versao: string; commit: string };
  userAgent?: unknown;
  contexto: { modo: string | null; rota: string | null; estado: EstadoDoContexto; sampleRate: number | null; baseLatencyMs: number | null; outputLatencyMs: number | null; razaoRelogio: number | null; picoDoAppDb: number | null; /** O resultado do tom se repetido com o contexto padrão (quando falhou no modo escolhido). */ repeticaoPadrao?: Acustico | null };
  ouviu: Ouviu;
  mic: { estado: EstadoDoMic; permissao: string | null; muted: boolean | null; readyState: string | null; echoCancellation: boolean | null; noiseSuppression: boolean | null; autoGainControl: boolean | null; sampleRate: number | null; pisoRmsDb: number | null };
  tons: MedidaDoTom[];
  acustico: Acustico;
  /** A segunda etapa (um trecho de música do app captado pelo microfone); ausente em quem não a rodou. */
  musica?: MusicaDoDiagnostico | null;
  /** A terceira etapa (fase 2, I-58): a nota tocada, gravada pelo caminho do Gravador, conferida no arquivo e no detector do Afinador; ausente em quem não a rodou. */
  laco?: LacoDoDiagnostico | null;
  veredito: CodigoDoVeredito;
  nativo: EstadoNativo | null;
};

export type Relatorio = ReturnType<typeof normalizar>;

const contexto = (c: Cru) => ({
  modo: rotulo(c.modo),
  rota: rotulo(c.rota),
  estado: doConjunto(c.estado, ESTADOS) ?? "desconhecido",
  sampleRate: num(c.sampleRate, 0),
  baseLatencyMs: num(c.baseLatencyMs, 1),
  outputLatencyMs: num(c.outputLatencyMs, 1),
  razaoRelogio: num(c.razaoRelogio, 3),
  picoDoAppDb: num(c.picoDoAppDb, 1),
  repeticaoPadrao: doConjunto(c.repeticaoPadrao, ACUSTICOS),
});

const microfone = (m: Cru) => ({
  estado: doConjunto(m.estado, MICS) ?? "sem_dados",
  permissao: rotulo(m.permissao),
  muted: bool(m.muted),
  readyState: rotulo(m.readyState),
  echoCancellation: bool(m.echoCancellation),
  noiseSuppression: bool(m.noiseSuppression),
  autoGainControl: bool(m.autoGainControl),
  sampleRate: num(m.sampleRate, 0),
  pisoRmsDb: num(m.pisoRmsDb, 1),
});

const appDe = (a: Cru) => ({ versao: rotulo(a.versao), commit: rotulo(a.commit) });

const tom = (t: unknown) => {
  const o = obj(t);
  return { hz: num(o.hz, 0), nivelDb: num(o.nivelDb, 1), snrDb: num(o.snrDb, 1), resultado: doConjunto(o.resultado, RESULTADOS) ?? "nao" };
};

const nativo = (n: Cru) => ({
  volumeMidia: num(n.volumeMidia, 0),
  volumeMaximo: num(n.volumeMaximo, 0),
  mudo: bool(n.mudo),
  modo: num(n.modo, 0),
  tocandoMidia: bool(n.tocandoMidia),
  saidas: (Array.isArray(n.saidas) ? n.saidas : []).map((s) => doConjunto(s, SAIDAS)).filter((s): s is (typeof SAIDAS)[number] => s !== null).slice(0, 4),
});

const notaDaMusica = (t: unknown) => {
  const n = obj(t);
  return { midi: num(n.midi, 0), nivelDb: num(n.nivelDb, 1), snrDb: num(n.snrDb, 1), resultado: doConjunto(n.resultado, NOTAS_DA_MUSICA) ?? "nao" };
};

const ID_DO_INSTRUMENTO = /^[a-z0-9_]{1,32}$/i; // o id do instrumento tem sublinhado ("orgao_principal"), que `rotulo` não aceita

function musica(bruto: unknown) {
  const resultado = doConjunto(obj(bruto).resultado, MUSICAS);
  if (!resultado) return null;
  const o = obj(bruto);
  return {
    resultado,
    motivo: doConjunto(o.motivo, ["tons", "fone"] as const),
    erro: doConjunto(o.erro, ["contexto", "interrompido"] as const),
    origem: doConjunto(o.origem, ["sintetizado", "gravado"] as const),
    instrumento: typeof o.instrumento === "string" && ID_DO_INSTRUMENTO.test(o.instrumento) ? o.instrumento : null,
    transposicao: num(o.transposicao, 0),
    andamento: num(o.andamento, 0),
    detectadas: num(o.detectadas, 0),
    validas: num(o.validas, 0),
    notas: (Array.isArray(o.notas) ? o.notas : []).slice(0, 8).map(notaDaMusica),
  };
}

/**
 * A lista branca, num lugar só: copia campo a campo, só números, booleanos e rótulos de listas fechadas. Serve para montar o relatório novo (`montarRelatorio`) E para reconstruir o que se lê do
 * armazenamento (`relatoriosDoTexto`): um valor antigo, adulterado ou escrito por outra versão do app nunca passa com campos a mais.
 */
function normalizar(x: Cru, aparelho: AparelhoResumido) {
  return {
    quando: typeof x.quando === "string" && x.quando.length <= 32 && ISO.test(x.quando) ? x.quando : "",
    app: appDe(obj(x.app)),
    aparelho,
    contexto: contexto(obj(x.contexto)),
    ouviu: doConjunto(x.ouviu, ["sim", "nao"] as const),
    mic: microfone(obj(x.mic)),
    tons: (Array.isArray(x.tons) ? x.tons : []).slice(0, 8).map(tom),
    acustico: doConjunto(x.acustico, ACUSTICOS) ?? "inconclusivo",
    // Relatórios do formato /1 não têm `musica`: lidos com null. Só entra o que está na lista branca.
    musica: musica(x.musica),
    // Relatórios dos formatos /1 e /2 não têm `laco`: lidos com null.
    laco: laco(x.laco),
    veredito: doConjunto(x.veredito, VEREDITOS) ?? "inconclusivo",
    nativo: x.nativo ? nativo(obj(x.nativo)) : null,
  };
}

/** Monta o relatório novo copiando SÓ os campos permitidos (a lista branca). Valores fora do esperado viram `null`. O userAgent é reduzido a modelo, Android e WebView. */
export function montarRelatorio(e: EntradaDoRelatorio) {
  return normalizar(e as unknown as Cru, resumirUserAgent(e.userAgent));
}

/** Reconstrói um relatório já resumido (o formato guardado) passando de novo pela lista branca; null se não parece um relatório. */
export function reconstruir(bruto: unknown): Relatorio | null {
  const x = obj(bruto);
  if (!("veredito" in x) || !("contexto" in x)) return null;
  const a = obj(x.aparelho);
  return normalizar(x, { modelo: campo(a.modelo, MODELO), android: campo(a.android, SO_NUMEROS), webview: campo(a.webview, SO_NUMEROS) });
}

/** O arquivo que a pessoa compartilha: TODOS os relatórios guardados, com a versão do app e a data da exportação. */
export function arquivoDeDiagnostico(relatorios: readonly Relatorio[], app: string, exportadoEm: string) {
  return { formato: FORMATO_DO_DIAGNOSTICO, app, exportadoEm, relatorios };
}
