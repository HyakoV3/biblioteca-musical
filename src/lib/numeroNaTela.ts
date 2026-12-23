// O número do hino NA TELA (docs/FORMATO.md, "Número na tela"). O número é a chave técnica de tudo (gravações, posição, recentes, "Só a minha voz"), mas os hinos de uma
// coleção sem número (pacotes com `hinario.numerado: false` e os Exemplos) não o mostram em lugar nenhum. Este módulo é PURO e guarda só a regra, que quem conhece as
// coleções registra (`hinario/colecoes.ts`): assim textos e nomes que não dependem do estado do app (nome da gravação, contexto) podem perguntar sem importá-lo.
// Sem regra registrada, todo número aparece (o comportamento de sempre).
let regra: (numero: number) => boolean = () => true;

/** Quem conhece as coleções diz aqui se o número de um hino aparece na tela. */
export function registrarRegraDoNumero(f: (numero: number) => boolean): void {
  regra = f;
}

/** O número deste hino aparece na tela? */
export const numeroNaTela = (numero: number): boolean => regra(numero);

/** "10 · Título" nos hinos numerados e só "Título" nos outros. */
export const tituloComNumero = (numero: number, titulo: string): string => (regra(numero) ? `${numero} · ${titulo}` : titulo);
