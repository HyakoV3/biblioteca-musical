// A partitura no hino (I-08): quando a aba aparece, qual tom (instrumento) mostrar e o zoom. Regras puras, sem acesso ao armazenamento nem ao Rust.
import { TONS, type PartiturasInstaladas, type Tom } from "./partituras/tipos";

/**
 * O que o hino tem de partitura, a partir de quais hinos o pacote importado trouxe (`Pacote.partituras`):
 *  - `tem`: este hino tem partitura;
 *  - `sem_pacote`: nenhum hino tem (nunca se importou um pacote `.zip` com partituras): a aba aparece com um aviso e um botão
 *    para Ajustes, onde se importa o pacote;
 *  - `nao_tem`: o pacote tem partituras, mas não deste hino: a aba não aparece (nada a mostrar nem a pedir).
 */
export type EstadoPartitura = "tem" | "sem_pacote" | "nao_tem";

export function estadoDaPartitura(partituras: readonly number[], numero: number): EstadoPartitura {
  if (partituras.includes(numero)) return "tem";
  return partituras.length === 0 ? "sem_pacote" : "nao_tem";
}

/** Os tons que têm alguma partitura instalada, na ordem em que a tela os lista. */
export const tonsInstalados = (instaladas: PartiturasInstaladas): Tom[] => TONS.filter((t) => (instaladas[t]?.length ?? 0) > 0);

/**
 * Qual tom a tela mostra: o escolhido, se estiver instalado; senão o primeiro instalado (na ordem dos tons); `null` se nenhum está instalado.
 * É o tom que Ajustes destaca; para um hino em particular vale `tomDoHino`, que cai em outro tom se o escolhido não tem aquele hino.
 */
export function tomAtivo(instaladas: PartiturasInstaladas, escolhido: Tom | null): Tom | null {
  const lista = tonsInstalados(instaladas);
  if (escolhido !== null && lista.includes(escolhido)) return escolhido;
  return lista[0] ?? null;
}

/**
 * A partitura de um hino: o tom a ler e o estado da aba. Vale o tom ativo se ele tem o hino; senão o primeiro tom instalado que tem (um pacote
 * pode ter menos hinos que outro); sem nenhum que tenha, `nao_tem` (há partituras, mas não deste hino) ou `sem_pacote` (nenhum tom instalado).
 */
export function partituraDoHino(instaladas: PartiturasInstaladas, { escolhido, numero }: { escolhido: Tom | null; numero: number }): { estado: EstadoPartitura; tom: Tom | null } {
  const ativo = tomAtivo(instaladas, escolhido);
  if (ativo === null) return { estado: "sem_pacote", tom: null };
  if (instaladas[ativo]?.includes(numero)) return { estado: "tem", tom: ativo };
  const outro = tonsInstalados(instaladas).find((t) => instaladas[t]?.includes(numero));
  return outro ? { estado: "tem", tom: outro } : { estado: "nao_tem", tom: null };
}

/** Como `partituraDoHino`; num hino de pacote extra, sem nenhuma partitura do pacote instalada a aba não aparece (`nao_tem`), em vez do aviso que leva a baixar o hinário. */
export function partituraDeUmHino(instaladas: PartiturasInstaladas, { escolhido, numero, extra }: { escolhido: Tom | null; numero: number; extra: boolean }): { estado: EstadoPartitura; tom: Tom | null } {
  const r = partituraDoHino(instaladas, { escolhido, numero });
  return extra && r.estado === "sem_pacote" ? { estado: "nao_tem", tom: null } : r;
}

/** A aba Partitura existe neste hino? Sim quando tem partitura e quando nenhum pacote foi importado (aí é o aviso). */
export const temAbaPartitura = (estado: EstadoPartitura): boolean => estado !== "nao_tem";

/**
 * Duas versões de cada partitura, desenhadas para larguras de tela diferentes: o SVG é pré-desenhado, então as quebras de linha são
 * FIXAS (virar o celular ou diminuir o zoom só redimensiona, não reorganiza os compassos). `retrato` tem ~1,6 compasso por linha e
 * `paisagem` ~3 (tools/gerar-partituras.py do repositório de pacotes); a paisagem é opcional no pacote, e sem ela o Rust devolve o retrato.
 */
export type Variante = "retrato" | "paisagem";

/** A partir de que largura de janela vale a versão de paisagem: 36rem (576 px com a fonte padrão). Em `rem`, então com a fonte do sistema
 *  maior a janela precisa ser mais larga em px: o texto e a partitura crescem juntos. Celular em pé (~26rem) fica no retrato; celular
 *  deitado, tablet e computador, na paisagem. */
export const CONSULTA_PAISAGEM = "(min-width: 36rem)";

export const varianteDaTela = (larga: boolean): Variante => (larga ? "paisagem" : "retrato");

/**
 * Tamanhos da partitura, de 50% a 400% da largura da tela, em 9 passos: o 100% (o padrão) cabe na largura, sem rolar de lado; abaixo dele
 * a partitura fica mais estreita que a tela (e centralizada), e acima dela rola para os lados. É a ESCALA que se guarda no aparelho, e não
 * o índice, para mudar os degraus um dia não embaralhar o que já estava salvo.
 */
export const ESCALAS_PARTITURA = [0.5, 0.65, 0.8, 1, 1.25, 1.5, 2, 3, 4] as const;
/** Índice do tamanho padrão (100%). */
export const ZOOM_PADRAO = 3;

/** Mantém o passo dentro dos limites; valor inválido (NaN, texto) volta ao padrão. */
export function limitarZoom(p: unknown): number {
  if (typeof p !== "number" || !Number.isFinite(p)) return ZOOM_PADRAO;
  return Math.min(ESCALAS_PARTITURA.length - 1, Math.max(0, Math.round(p)));
}

export const escalaDoZoom = (passo: number): number => ESCALAS_PARTITURA[limitarZoom(passo)];

/** O passo de uma escala guardada (`1.25` é o passo 4), ou o padrão se não for exatamente um dos degraus. */
export function passoDaEscala(escala: unknown): number {
  const i = ESCALAS_PARTITURA.findIndex((e) => e === escala);
  return i < 0 ? ZOOM_PADRAO : i;
}

/** Aceita o que veio do armazenamento (qualquer coisa) e devolve um passo válido. Guardado como `{ escala }`; a chave antiga `zoom` (índice, de
 *  quando os degraus eram outros) é ignorada. */
export function normalizarZoom(bruto: unknown): number {
  if (typeof bruto !== "object" || bruto === null) return ZOOM_PADRAO;
  return passoDaEscala((bruto as Record<string, unknown>).escala);
}
