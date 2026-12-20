// Preferências de liga/desliga guardadas no aparelho (localStorage): "1" ligado, "0" desligado. Uma fábrica gera o par ler/salvar de cada uma, com as
// mesmas chaves de sempre. Sem armazenamento, ou sem nada guardado, vale o padrão.

import { gravarTexto, lerTexto } from "./armazenamento";

const ehTexto = (x: unknown): x is string => typeof x === "string";

const ligadoSeUm = (texto: string): boolean => texto === "1";

type OpcoesInterruptor = {
  chave: string;
  padrao: boolean;
  /** Como o texto guardado vira verdadeiro (por padrão, só "1"). */
  ligado?: (texto: string) => boolean;
};

function lerInterruptor({ chave, padrao, ligado = ligadoSeUm }: OpcoesInterruptor): boolean {
  const texto = lerTexto(chave, ehTexto, null);
  return texto === null ? padrao : ligado(texto);
}

/** O par ler/salvar de um interruptor. */
function criarInterruptor(opcoes: OpcoesInterruptor) {
  return {
    ler: (): boolean => lerInterruptor(opcoes),
    salvar: (valor: boolean): void => gravarTexto(opcoes.chave, valor ? "1" : "0"),
  };
}

/** Karaokê da letra ligado? Padrão: ligado (só tem efeito nos hinos que trazem a sincronia). */
const karaoke = criarInterruptor({ chave: "prefs.karaoke", padrao: true });
export const lerKaraoke = karaoke.ler;
export const salvarKaraoke = karaoke.salvar;

/** Manter a tela ligada enquanto o hino toca? Padrão: desligado (gasta bateria). */
const manterTela = criarInterruptor({ chave: "prefs.manter-tela", padrao: false });
export const lerManterTela = manterTela.ler;
export const salvarManterTela = manterTela.salvar;

/** Mostrar o aviso "Gravação guardada" quando a gravação para fora do Gravador (tela do hino)? Padrão: ligado. */
const avisoGuardada = criarInterruptor({ chave: "prefs.aviso-guardada", padrao: true, ligado: (t) => t !== "0" });
export const lerAvisoGuardada = avisoGuardada.ler;
export const salvarAvisoGuardada = avisoGuardada.salvar;

/** Contar "1, 2, 3, 4" (cliques) antes de o hino começar? Padrão: desligado. */
const contagem = criarInterruptor({ chave: "prefs.contagem-de-entrada", padrao: false });
export const lerContagem = contagem.ler;
export const salvarContagem = contagem.salvar;

/** Clique durante o hino, no 1º tempo de cada compasso mais forte? Padrão: desligado. */
const cliqueNoHino = criarInterruptor({ chave: "prefs.clique-no-hino", padrao: false });
export const lerCliqueNoHino = cliqueNoHino.ler;
export const salvarCliqueNoHino = cliqueNoHino.salvar;

const CHAVE_CIENTE = "prefs.aviso-independente";

/** A pessoa já disse "Concordo" ao aviso de que o app é independente e não oficial (Ajustes)? */
export function lerCiente(): boolean {
  return lerTexto(CHAVE_CIENTE, ehTexto, null) === "1";
}

export function salvarCiente(): void {
  gravarTexto(CHAVE_CIENTE, "1");
}
