// Preferências de liga/desliga guardadas no aparelho (localStorage): "1" ligado, "0" desligado. Uma fábrica gera o par ler/salvar de cada uma, com as
// mesmas chaves de sempre. Sem armazenamento, ou sem nada guardado, vale o padrão.

import { gravarTexto, lerTexto } from "./armazenamento";

const ehTexto = (x: unknown): x is string => typeof x === "string";

/** O par ler/salvar de um interruptor; `ligado` diz como o texto guardado vira verdadeiro (por padrão, só "1"). */
function criarInterruptor(chave: string, padrao: boolean, ligado: (texto: string) => boolean = (t) => t === "1") {
  return {
    ler: (): boolean => {
      const texto = lerTexto(chave, ehTexto, null);
      return texto === null ? padrao : ligado(texto);
    },
    salvar: (valor: boolean): void => gravarTexto(chave, valor ? "1" : "0"),
  };
}

/** Karaokê da letra ligado? Padrão: ligado (só tem efeito nos hinos que trazem a sincronia). */
const karaoke = criarInterruptor("prefs.karaoke", true);
export const lerKaraoke = karaoke.ler;
export const salvarKaraoke = karaoke.salvar;

/** Manter a tela ligada enquanto o hino toca? Padrão: desligado (gasta bateria). */
const manterTela = criarInterruptor("prefs.manter-tela", false);
export const lerManterTela = manterTela.ler;
export const salvarManterTela = manterTela.salvar;

/** Mostrar o aviso "Gravação guardada" quando a gravação para fora do Gravador (tela do hino)? Padrão: ligado. */
const avisoGuardada = criarInterruptor("prefs.aviso-guardada", true, (t) => t !== "0");
export const lerAvisoGuardada = avisoGuardada.ler;
export const salvarAvisoGuardada = avisoGuardada.salvar;

/** Contar "1, 2, 3, 4" (cliques) antes de o hino começar? Padrão: desligado. */
const contagem = criarInterruptor("prefs.contagem-de-entrada", false);
export const lerContagem = contagem.ler;
export const salvarContagem = contagem.salvar;

/** Clique durante o hino, no 1º tempo de cada compasso mais forte? Padrão: desligado. */
const cliqueNoHino = criarInterruptor("prefs.clique-no-hino", false);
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
