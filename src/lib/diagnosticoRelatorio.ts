// O relatório do diagnóstico de som (Ajustes): o que o teste guarda e o arquivo .json que a pessoa compartilha. PRIVACIDADE POR CONSTRUÇÃO: `montarRelatorio` copia só campos conhecidos, um a um,
// e só números, textos de uma lista fechada e booleanos; nenhum identificador do aparelho (deviceId, groupId), nenhum nome de dispositivo (label: um fone Bluetooth pode ter o nome da pessoa),
// o userAgent inteiro (traz o build do aparelho) nem amostras de áudio. Nada sai do app sem a folha de compartilhar do sistema.
import type { Acustico, CodigoDoVeredito, EstadoDoContexto, EstadoDoMic, MedidaDoTom, Ouviu, ResultadoDoTom } from "./diagnosticoSom";
import type { MusicaDoDiagnostico, ResultadoDaNota } from "./diagnosticoSomNotas";

export const FORMATO_DO_DIAGNOSTICO = "bibliotecamusical-diagnostico/2";
export const CHAVE_DIAGNOSTICOS = "diagnostico.relatorios";
/** Quantos relatórios ficam guardados (os mais novos) e o teto de tamanho do que se grava. */
export const MAXIMO_DE_DIAGNOSTICOS = 5;
export const MAXIMO_DE_CARACTERES = 40_000;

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
  veredito: CodigoDoVeredito;
  nativo: EstadoNativo | null;
};

const num = (v: unknown, casas = 2): number | null => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 10 ** casas) / 10 ** casas : null);
const bool = (v: unknown): boolean | null => (typeof v === "boolean" ? v : null);
/** Um texto curto de uma lista fechada; qualquer outra coisa vira null (nada de texto livre no arquivo). */
const doConjunto = <T extends string>(v: unknown, permitidos: readonly T[]): T | null => (typeof v === "string" && (permitidos as readonly string[]).includes(v) ? (v as T) : null);
/** Um rótulo curto (modo, rota, permissão, estado da faixa): só letras, números, ponto e hífen, até 24 caracteres. */
const rotulo = (v: unknown): string | null => (typeof v === "string" && /^[a-z0-9.-]{1,24}$/i.test(v) ? v : null);

const ESTADOS = ["running", "suspended", "interrupted", "closed", "desconhecido"] as const;
const MICS = ["ok", "mudo", "quase_mudo", "sem_dados", "pulado"] as const;
const ACUSTICOS = ["detectado", "fraco", "nao", "inconclusivo", "pulado"] as const;
const RESULTADOS: readonly ResultadoDoTom[] = ["detectado", "fraco", "nao"];
const VEREDITOS = ["tudo_ok", "contexto_nao_sobe", "relogio_parado", "app_nao_gerou", "pessoa_nao_ouviu", "pessoa_nao_ouviu_mic_ouviu", "mic_mudo", "mic_nao_ouve", "inconclusivo_eco", "musica_nao_chega", "musica_parcial", "inconclusivo"] as const;
const MUSICAS = ["detectada", "parcial", "nao", "inconclusivo", "pulado", "erro"] as const;
const NOTAS_DA_MUSICA: readonly ResultadoDaNota[] = ["detectada", "fraca", "nao", "sem_janela"];
const SAIDAS = ["alto-falante", "fio", "usb", "bluetooth"] as const;

export type Relatorio = ReturnType<typeof normalizar>;

const ISO = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;
const SO_NUMEROS = /^[\d.]{1,20}$/;
const MODELO = /^[\w .+-]{1,40}$/;
/** Um campo de `aparelho` que já veio resumido (lido do armazenamento): revalida o formato, porque o valor pode ter sido adulterado. */
const campo = (v: unknown, formato: RegExp): string | null => (typeof v === "string" && formato.test(v) ? v : null);

type Cru = Record<string, unknown>;
const obj = (v: unknown): Cru => (v && typeof v === "object" && !Array.isArray(v) ? (v as Cru) : {});

/**
 * A lista branca, num lugar só: copia campo a campo, só números, booleanos e rótulos de listas fechadas. Serve para montar o relatório novo (`montarRelatorio`) E para reconstruir o que se lê do
 * armazenamento (`relatoriosDoTexto`): um valor antigo, adulterado ou escrito por outra versão do app nunca passa com campos a mais.
 */
function normalizar(x: Cru, aparelho: AparelhoResumido) {
  const app = obj(x.app);
  const c = obj(x.contexto);
  const m = obj(x.mic);
  const n = x.nativo ? obj(x.nativo) : null;
  return {
    quando: typeof x.quando === "string" && x.quando.length <= 32 && ISO.test(x.quando) ? x.quando : "",
    app: { versao: rotulo(app.versao), commit: rotulo(app.commit) },
    aparelho,
    contexto: {
      modo: rotulo(c.modo),
      rota: rotulo(c.rota),
      estado: doConjunto(c.estado, ESTADOS) ?? "desconhecido",
      sampleRate: num(c.sampleRate, 0),
      baseLatencyMs: num(c.baseLatencyMs, 1),
      outputLatencyMs: num(c.outputLatencyMs, 1),
      razaoRelogio: num(c.razaoRelogio, 3),
      picoDoAppDb: num(c.picoDoAppDb, 1),
      repeticaoPadrao: doConjunto(c.repeticaoPadrao, ACUSTICOS),
    },
    ouviu: doConjunto(x.ouviu, ["sim", "nao"] as const),
    mic: {
      estado: doConjunto(m.estado, MICS) ?? "sem_dados",
      permissao: rotulo(m.permissao),
      muted: bool(m.muted),
      readyState: rotulo(m.readyState),
      echoCancellation: bool(m.echoCancellation),
      noiseSuppression: bool(m.noiseSuppression),
      autoGainControl: bool(m.autoGainControl),
      sampleRate: num(m.sampleRate, 0),
      pisoRmsDb: num(m.pisoRmsDb, 1),
    },
    tons: (Array.isArray(x.tons) ? x.tons : []).slice(0, 8).map((t) => {
      const o = obj(t);
      return { hz: num(o.hz, 0), nivelDb: num(o.nivelDb, 1), snrDb: num(o.snrDb, 1), resultado: doConjunto(o.resultado, RESULTADOS) ?? "nao" };
    }),
    acustico: doConjunto(x.acustico, ACUSTICOS) ?? "inconclusivo",
    // Relatórios do formato /1 não têm `musica`: lidos com null. Só entra o que está na lista branca.
    musica: musica(x.musica),
    veredito: doConjunto(x.veredito, VEREDITOS) ?? "inconclusivo",
    nativo: n
      ? {
          volumeMidia: num(n.volumeMidia, 0),
          volumeMaximo: num(n.volumeMaximo, 0),
          mudo: bool(n.mudo),
          modo: num(n.modo, 0),
          tocandoMidia: bool(n.tocandoMidia),
          saidas: (Array.isArray(n.saidas) ? n.saidas : []).map((s) => doConjunto(s, SAIDAS)).filter((s): s is (typeof SAIDAS)[number] => s !== null).slice(0, 4),
        }
      : null,
  };
}

function musica(bruto: unknown) {
  const resultado = doConjunto(obj(bruto).resultado, MUSICAS);
  if (!resultado) return null;
  const o = obj(bruto);
  return {
    resultado,
    motivo: doConjunto(o.motivo, ["tons", "fone"] as const),
    erro: doConjunto(o.erro, ["contexto", "interrompido"] as const),
    origem: doConjunto(o.origem, ["sintetizado", "gravado"] as const),
    instrumento: typeof o.instrumento === "string" && /^[a-z0-9_]{1,32}$/i.test(o.instrumento) ? o.instrumento : null, // o id do instrumento tem sublinhado ("orgao_principal"), que `rotulo` não aceita
    transposicao: num(o.transposicao, 0),
    andamento: num(o.andamento, 0),
    detectadas: num(o.detectadas, 0),
    validas: num(o.validas, 0),
    notas: (Array.isArray(o.notas) ? o.notas : []).slice(0, 8).map((t) => {
      const n = obj(t);
      return { midi: num(n.midi, 0), nivelDb: num(n.nivelDb, 1), snrDb: num(n.snrDb, 1), resultado: doConjunto(n.resultado, NOTAS_DA_MUSICA) ?? "nao" };
    }),
  };
}

/** Monta o relatório novo copiando SÓ os campos permitidos (a lista branca). Valores fora do esperado viram `null`. O userAgent é reduzido a modelo, Android e WebView. */
export function montarRelatorio(e: EntradaDoRelatorio) {
  return normalizar(e as unknown as Cru, resumirUserAgent(e.userAgent));
}

/** Reconstrói um relatório já resumido (o formato guardado) passando de novo pela lista branca; null se não parece um relatório. */
function reconstruir(bruto: unknown): Relatorio | null {
  const x = obj(bruto);
  if (!("veredito" in x) || !("contexto" in x)) return null;
  const a = obj(x.aparelho);
  return normalizar(x, { modelo: campo(a.modelo, MODELO), android: campo(a.android, SO_NUMEROS), webview: campo(a.webview, SO_NUMEROS) });
}

/** Põe `novo` no topo, mantendo no máximo `maximo` relatórios e `maxCaracteres` de texto (descarta os mais velhos até caber). */
export function acrescentarRelatorio(lista: readonly Relatorio[], novo: Relatorio, maximo: number = MAXIMO_DE_DIAGNOSTICOS, maxCaracteres: number = MAXIMO_DE_CARACTERES): Relatorio[] {
  let r = [novo, ...lista].slice(0, maximo);
  while (r.length > 1 && JSON.stringify(r).length > maxCaracteres) r = r.slice(0, -1);
  return r;
}

/** Lê a lista guardada com tolerância: texto vazio, corrompido ou de outro formato vira lista vazia; itens que não parecem relatório são descartados e os demais são RECONSTRUÍDOS pela lista branca. */
export function relatoriosDoTexto(bruto: string | null): Relatorio[] {
  if (!bruto) return [];
  try {
    const v: unknown = JSON.parse(bruto);
    if (!Array.isArray(v)) return [];
    return v.map(reconstruir).filter((r): r is Relatorio => r !== null).slice(0, MAXIMO_DE_DIAGNOSTICOS);
  } catch {
    return [];
  }
}

/** O arquivo que a pessoa compartilha: TODOS os relatórios guardados, com a versão do app e a data da exportação. */
export function arquivoDeDiagnostico(relatorios: readonly Relatorio[], app: string, exportadoEm: string) {
  return { formato: FORMATO_DO_DIAGNOSTICO, app, exportadoEm, relatorios };
}

export function lerDiagnosticos(): Relatorio[] {
  try {
    return relatoriosDoTexto(localStorage.getItem(CHAVE_DIAGNOSTICOS));
  } catch {
    return [];
  }
}

/** Guarda a lista. Devolve `false` se não deu (cota cheia, modo privado), para a tela poder avisar em vez de dizer que guardou. */
export function salvarDiagnosticos(lista: readonly Relatorio[]): boolean {
  try {
    localStorage.setItem(CHAVE_DIAGNOSTICOS, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

/** Apaga o que está guardado. Devolve `false` se não deu (os dados continuam lá), para a tela não dizer que apagou. */
export function apagarDiagnosticos(): boolean {
  try {
    localStorage.removeItem(CHAVE_DIAGNOSTICOS);
    return true;
  } catch {
    return false;
  }
}
