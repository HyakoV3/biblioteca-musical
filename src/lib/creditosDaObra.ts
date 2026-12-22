// Os campos de texto da atribuição de uma obra (`hino.creditos`), na ordem de leitura, com a chave do rótulo traduzido. Só os que a obra traz.
import type { Creditos } from "./biblioteca.svelte";
import type { Chave } from "./i18n/pt";

const CAMPOS = [
  ["creditos.obra_letra", "letra"],
  ["creditos.obra_musica", "musica"],
  ["creditos.obra_traducao", "traducao"],
  ["creditos.obra_edicao", "edicao"],
  ["creditos.obra_licenca", "licenca"],
] as const satisfies readonly (readonly [Chave, keyof Creditos])[];

export type CampoDaObra = { rotulo: Chave; texto: string };

/** Os campos de texto preenchidos, com o rótulo. Texto vazio ou só de espaços não conta. */
export const camposDaObra = (c: Creditos | null | undefined): CampoDaObra[] =>
  CAMPOS.flatMap(([rotulo, campo]) => {
    const texto = c?.[campo]?.trim();
    return texto ? [{ rotulo, texto }] : [];
  });
