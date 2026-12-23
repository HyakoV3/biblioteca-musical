// As coleções da lista de hinos, a partir do que está instalado (ver `colecoes-modelo.ts`, que tem as regras). Os extras são lidos a cada chamada de um `$derived`,
// então a lista acompanha instalar e remover um pacote.
import { biblioteca, type Pacote } from "../biblioteca.svelte";
import type { PacoteExtraInstalado } from "./extras-api";
import { indice } from "../indice/indice.svelte";
import { extrasInstalados } from "./extras-instalados.svelte";
import { registrarRegraDoNumero } from "../numeroNaTela";
import { montarColecoes, type Colecao } from "./colecoes-modelo";

export type { Colecao, TipoDeColecao } from "./colecoes-modelo";

type Hinario = Pacote["hinario"];
const daqui = (id: string, h: Hinario) => ({ id, nome: h.hinario.nome, hinos: h.hinos, numerado: h.hinario.numerado });
const doExtra = (e: PacoteExtraInstalado) => (e.pacote ? [daqui(e.id, e.pacote.hinario)] : []);

const idDoIndice = (x: { id: string }) => x.id;

/** As coleções de hoje, no idioma `idioma` da interface (a ordem alfabética dos sem número depende dele). */
export function colecoesDe(idioma: string): Colecao[] {
  const p = biblioteca.pacote;
  const principal = p && { ...daqui(p.hinario.hinario.id, p.hinario), exemplo: p.exemplo };
  const extras = extrasInstalados.lista.flatMap(doExtra);
  return montarColecoes({ idioma, principal, extras, ordemDoIndice: (indice.atual?.pacotes ?? []).map(idDoIndice) });
}

/**
 * O número deste hino aparece na tela? Só nos hinos de coleção numerada: os de um pacote extra com `numerado: false` e os de exemplo não mostram número (ele segue
 * como chave técnica de gravações, posição, recentes e favoritos). O número que não é de nenhum hino instalado também vale como numerado.
 */
export function numeroVisivel(numero: number): boolean {
  const extra = extrasInstalados.achar(numero);
  if (extra) return extra.numerado;
  const p = biblioteca.pacote;
  return !(p?.exemplo ?? false) && p?.hinario.hinario.numerado !== false;
}

registrarRegraDoNumero(numeroVisivel); // quem só precisa perguntar (nome da gravação, contexto) usa `numeroNaTela`, sem importar o estado do app

/** O nome mostrado da coleção: o do pacote ("Hinário 5", "Natal"), e o dos Exemplos (ou do hinário sem nome) vem da tradução. */
export const nomeDaColecao = (c: Pick<Colecao, "tipo" | "nome">, t: (chave: "colecao.exemplos" | "colecao.principal") => string): string => (c.tipo === "exemplos" ? t("colecao.exemplos") : c.nome || t("colecao.principal"));
