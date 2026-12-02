// O relatório do diagnóstico de som (Ajustes): o que o teste guarda e o arquivo .json que a pessoa compartilha. PRIVACIDADE POR CONSTRUÇÃO: `montarRelatorio` copia só campos conhecidos, um a um,
// e só números, textos de uma lista fechada e booleanos; nenhum identificador do aparelho (deviceId, groupId), nenhum nome de dispositivo (label: um fone Bluetooth pode ter o nome da pessoa),
// o userAgent inteiro (traz o build do aparelho) nem amostras de áudio. Nada sai do app sem a folha de compartilhar do sistema.
import type { Acustico, CodigoDoVeredito, EstadoDoContexto, EstadoDoMic, MedidaDoTom, Ouviu, ResultadoDoTom } from "./diagnosticoSom";

export const FORMATO_DO_DIAGNOSTICO = "bibliotecamusical-diagnostico/1";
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
  contexto: { modo: string | null; rota: string | null; estado: EstadoDoContexto; sampleRate: number | null; baseLatencyMs: number | null; outputLatencyMs: number | null; razaoRelogio: number | null; picoDoAppDb: number | null };
  ouviu: Ouviu;
  mic: { estado: EstadoDoMic; permissao: string | null; muted: boolean | null; readyState: string | null; echoCancellation: boolean | null; noiseSuppression: boolean | null; autoGainControl: boolean | null; sampleRate: number | null; pisoRmsDb: number | null };
  tons: MedidaDoTom[];
  acustico: Acustico;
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
const VEREDITOS = ["tudo_ok", "contexto_nao_sobe", "relogio_parado", "app_nao_gerou", "pessoa_nao_ouviu", "pessoa_nao_ouviu_mic_ouviu", "mic_mudo", "mic_nao_ouve", "inconclusivo_eco", "inconclusivo"] as const;
const SAIDAS = ["alto-falante", "fio", "usb", "bluetooth"] as const;

export type Relatorio = ReturnType<typeof montarRelatorio>;

/** Monta o relatório copiando SÓ os campos permitidos (a lista branca). Valores fora do esperado viram `null`. */
export function montarRelatorio(e: EntradaDoRelatorio) {
  const n = e.nativo;
  return {
    quando: typeof e.quando === "string" ? e.quando.slice(0, 32) : "",
    app: { versao: rotulo(e.app?.versao), commit: rotulo(e.app?.commit) },
    aparelho: resumirUserAgent(e.userAgent),
    contexto: {
      modo: rotulo(e.contexto?.modo),
      rota: rotulo(e.contexto?.rota),
      estado: doConjunto(e.contexto?.estado, ESTADOS) ?? "desconhecido",
      sampleRate: num(e.contexto?.sampleRate, 0),
      baseLatencyMs: num(e.contexto?.baseLatencyMs, 1),
      outputLatencyMs: num(e.contexto?.outputLatencyMs, 1),
      razaoRelogio: num(e.contexto?.razaoRelogio, 3),
      picoDoAppDb: num(e.contexto?.picoDoAppDb, 1),
    },
    ouviu: doConjunto(e.ouviu, ["sim", "nao"] as const),
    mic: {
      estado: doConjunto(e.mic?.estado, MICS) ?? "sem_dados",
      permissao: rotulo(e.mic?.permissao),
      muted: bool(e.mic?.muted),
      readyState: rotulo(e.mic?.readyState),
      echoCancellation: bool(e.mic?.echoCancellation),
      noiseSuppression: bool(e.mic?.noiseSuppression),
      autoGainControl: bool(e.mic?.autoGainControl),
      sampleRate: num(e.mic?.sampleRate, 0),
      pisoRmsDb: num(e.mic?.pisoRmsDb, 1),
    },
    tons: (Array.isArray(e.tons) ? e.tons : []).slice(0, 8).map((t) => ({ hz: num(t?.hz, 0), nivelDb: num(t?.nivelDb, 1), snrDb: num(t?.snrDb, 1), resultado: doConjunto(t?.resultado, RESULTADOS) ?? "nao" })),
    acustico: doConjunto(e.acustico, ACUSTICOS) ?? "inconclusivo",
    veredito: doConjunto(e.veredito, VEREDITOS) ?? "inconclusivo",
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

/** Põe `novo` no topo, mantendo no máximo `maximo` relatórios e `maxCaracteres` de texto (descarta os mais velhos até caber). */
export function acrescentarRelatorio(lista: readonly Relatorio[], novo: Relatorio, maximo: number = MAXIMO_DE_DIAGNOSTICOS, maxCaracteres: number = MAXIMO_DE_CARACTERES): Relatorio[] {
  let r = [novo, ...lista].slice(0, maximo);
  while (r.length > 1 && JSON.stringify(r).length > maxCaracteres) r = r.slice(0, -1);
  return r;
}

/** Lê a lista guardada com tolerância: texto vazio, corrompido ou de outro formato vira lista vazia; itens que não são objeto são descartados. */
export function relatoriosDoTexto(bruto: string | null): Relatorio[] {
  if (!bruto) return [];
  try {
    const v: unknown = JSON.parse(bruto);
    if (!Array.isArray(v)) return [];
    return v.filter((x): x is Relatorio => !!x && typeof x === "object" && !Array.isArray(x) && "veredito" in x && "contexto" in x).slice(0, MAXIMO_DE_DIAGNOSTICOS);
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

export function salvarDiagnosticos(lista: readonly Relatorio[]): void {
  try {
    localStorage.setItem(CHAVE_DIAGNOSTICOS, JSON.stringify(lista));
  } catch {
    // sem armazenamento: o relatório vale só até fechar a tela
  }
}

export function apagarDiagnosticos(): void {
  try {
    localStorage.removeItem(CHAVE_DIAGNOSTICOS);
  } catch {
    // nada a apagar
  }
}
