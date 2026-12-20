// Preferência de aparência: Automático (padrão, segue o sistema), Claro, Escuro ou Alto contraste (I-06, baixa visão).
// "sistema" não define data-tema e deixa o CSS seguir prefers-color-scheme. O Automático NÃO liga o alto contraste sozinho
// (prefers-contrast): não se sabe se a WebView repassa essa preferência, e mudar a cor de quem não escolheu surpreenderia.
// O app.html aplica a escolha salva antes da primeira pintura, para não piscar.

import { gravarTexto, lerTexto } from "./armazenamento";
import { CHAVE_ESTILO, ESTILOS, ehEstilo, type Estilo } from "./estilos";

export { ESTILOS, type Estilo };

export const TEMAS = ["sistema", "claro", "escuro", "alto-contraste"] as const;
export type Tema = (typeof TEMAS)[number];

const CHAVE = "tema";

const ehTema = (x: unknown): x is Tema => typeof x === "string" && (TEMAS as readonly string[]).includes(x);

const PADRAO_DO_ATRIBUTO = { tema: "sistema", estilo: "normal" };

/** Define o atributo `data-<nome>` do <html>, ou o remove quando o valor é o padrão do CSS. */
function aplicarAtributo(nome: "tema" | "estilo", valor: string) {
  if (valor === PADRAO_DO_ATRIBUTO[nome]) delete document.documentElement.dataset[nome];
  else document.documentElement.dataset[nome] = valor;
}

const inicial = (): Tema => lerTexto(CHAVE, ehTema, "sistema");

/** Aplica o tema ao documento (chamado pelo layout sempre que a escolha muda). */
export function aplicarTema(t: Tema) {
  aplicarAtributo("tema", t);
}

// --- Estilo de cor (normal, pergaminho, marinho), independente do modo acima ---
const estiloInicial = (): Estilo => lerTexto(CHAVE_ESTILO, ehEstilo, "normal");

/** Aplica o estilo ao documento. O normal é o padrão do CSS, então não leva atributo. */
export function aplicarEstilo(e: Estilo) {
  aplicarAtributo("estilo", e);
}

/** Um valor reativo cuja troca já é gravada em `chave`. */
function criarEscolha<T extends string>(chave: string, inicial: T) {
  let valor = $state<T>(inicial);
  return {
    get atual(): T {
      return valor;
    },
    set atual(v: T) {
      valor = v;
      gravarTexto(chave, v);
    },
  };
}

export const estilo = criarEscolha<Estilo>(CHAVE_ESTILO, estiloInicial());

export const tema = criarEscolha<Tema>(CHAVE, inicial());
