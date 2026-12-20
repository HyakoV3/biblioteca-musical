// Idiomas da interface. Para adicionar um idioma: crie <codigo>.ts (copie pt.ts, traduza os
// valores e mantenha as chaves) e registre em IDIOMAS e em CARGAS abaixo. Veja docs/TRADUCOES.md.
//
// Só o português vem junto do código (é a reserva de `t()`: chave que falta em outro idioma cai nele). Os outros dicionários (~45 KB cada,
// minificados) são baixados sob demanda, só o do idioma escolhido: ver `carregarIdioma`.
import { pt, type Chave, type Dicionario } from "./pt";
import { IDIOMAS, doSistema, guardarEscolha, inicial, salvo, type Idioma } from "./idiomas";
import { preencher, textoPlural, type BasePlural, type Parametros } from "./textos";

export { IDIOMAS, type Idioma };
export type { BasePlural };

/** Como baixar o dicionário de cada idioma (o `pt` já está carregado). */
const CARGAS: Record<Exclude<Idioma, "pt">, () => Promise<Dicionario>> = {
  es: () => import("./es").then((m) => m.es),
  en: () => import("./en").then((m) => m.en),
};

let atual = $state<Idioma>(inicial());
/** `true` enquanto o idioma segue o do aparelho (nada foi escolhido em Ajustes, ou a pessoa voltou a "Automático"). */
let automatico = $state<boolean>(salvo() === null);
// Os dicionários já carregados. `$state.raw`: trocado inteiro a cada carga, e `t()` relê ao carregar (o texto passa do português ao idioma certo).
let carregados = $state.raw<Partial<Record<Idioma, Dicionario>>>({ pt });
const emCarga = new Map<Idioma, Promise<boolean>>();
/** Um pedido de troca de idioma (`auto`: seguir o aparelho). */
type Pedido = { id: Idioma; auto: boolean };
/** A última troca de idioma pedida em Ajustes: uma carga lenta de uma escolha antiga não pode sobrescrever a escolha mais nova. */
let ultimaEscolha: Pedido | null = null;

/** Registra o dicionário que chegou. */
function guardarDicionario(id: Idioma, dic: Dicionario): true {
  carregados = { ...carregados, [id]: dic };
  return true;
}

function avisarFalhaDeCarga(id: Idioma, e: unknown): false {
  console.error(`não foi possível carregar o idioma ${id}`, e);
  return false;
}

/** Depois da carga: vale o pedido se o dicionário veio e ninguém pediu outra coisa no meio; a escolha é salva (ou apagada, em "Automático") se o armazenamento deixar. */
function aplicarIdioma(pedido: Pedido, ok: boolean): void {
  if (!ok || ultimaEscolha !== pedido) return;
  atual = pedido.id;
  automatico = pedido.auto;
  guardarEscolha(pedido.id, pedido.auto);
}

/** Pede a troca e a aplica quando o dicionário chegar. */
function pedir(pedido: Pedido): void {
  ultimaEscolha = pedido;
  void carregarIdioma(pedido.id).then((ok) => aplicarIdioma(pedido, ok));
}

/**
 * Baixa o dicionário do idioma (se ainda não está) e o registra. Devolve se o dicionário está disponível: falha de rede ou de arquivo
 * vai para o console e devolve `false`, sem derrubar o app (o texto segue no português).
 */
export function carregarIdioma(id: Idioma): Promise<boolean> {
  if (carregados[id]) return Promise.resolve(true);
  const carga =
    emCarga.get(id) ??
    CARGAS[id as Exclude<Idioma, "pt">]()
      .then((dic) => guardarDicionario(id, dic))
      .catch((e: unknown) => avisarFalhaDeCarga(id, e))
      .finally(() => emCarga.delete(id));
  emCarga.set(id, carga);
  return carga;
}

/**
 * Carrega o idioma de agora (o salvo ou o do sistema): chamar antes de montar a tela (o `load` do layout), para não piscar português.
 * Se o dicionário não vier, a tela abre em português e o idioma volta a `pt` (sem apagar a preferência salva: a próxima abertura tenta de novo).
 */
export async function prepararIdioma(): Promise<void> {
  if (!(await carregarIdioma(atual))) atual = "pt";
}

export const i18n = {
  get idioma(): Idioma {
    return atual;
  },
  /**
   * Troca o idioma. Se o dicionário ainda não está carregado, a troca espera ele chegar (a tela não passa pelo português no meio);
   * se ele não vier, o idioma não muda nem é salvo; e só vale a ÚLTIMA escolha (uma carga lenta de uma escolha antiga é descartada).
   */
  set idioma(v: Idioma) {
    pedir({ id: v, auto: false });
  },
  /** `true` se o idioma segue o do aparelho (nada escolhido em Ajustes). */
  get automatico(): boolean {
    return automatico;
  },
  /** Volta a seguir o idioma do aparelho ("Automático"): apaga a escolha salva. Vale as mesmas regras de carga de uma troca comum. */
  seguirAparelho(): void {
    pedir({ id: doSistema(), auto: true });
  },
  /** Texto na língua atual; `{nome}` é substituído pelos parâmetros. Falta de chave cai no português. */
  t(chave: Chave, params?: Parametros): string {
    return preencher(carregados[atual]?.[chave] ?? pt[chave], params);
  },
  /**
   * Texto com plural: escolhe a forma pela regra da língua atual (Intl.PluralRules).
   * `{n}` recebe o número, a menos que `params` traga outro `n` (ex.: "+2" com sinal).
   * Com parâmetros extras, passe `{ n, params }` no lugar do número.
   * Ordem de busca: forma exata do plural, depois ".outros", depois o português.
   */
  tn(base: BasePlural, quanto: number | { n: number; params: Parametros }): string {
    const { n, params } = typeof quanto === "number" ? { n: quanto, params: undefined } : quanto;
    return textoPlural((carregados[atual] ?? pt) as Record<string, string>, { idioma: atual, base, n, params });
  },
};
