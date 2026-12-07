// As etapas extras do diagnóstico de som: a repetição com o contexto padrão (se o tom não voltou no modo escolhido) e a etapa da música. Usadas por `diagnosticoSomTeste.ts`.
import type { Acustico } from "./diagnosticoSom";
import { subir } from "./diagnosticoSomAudio";
import { fase, type Fase } from "./diagnosticoSomFase";
import { comecarAmostragem } from "./diagnosticoSomMemoria";
import { musica, type AlvoDaMusica } from "./diagnosticoSomMusica";
import { Cancelado, type Execucao } from "./diagnosticoSomTipos";

/** O tom não voltou no modo escolhido E o modo escolhido não é o automático: vale repetir com o contexto padrão. */
export const valeRepetir = (x: Execucao, f: Fase): boolean => f.acustico === "nao" && (x.d.modo() ?? "automatico") !== "automatico";

/** A repetição em si: um contexto padrão, subido com prazo; devolve o resultado acústico, ou `null` se ele não roda. */
async function repetirNoPadrao(x: Execucao, stream: MediaStream): Promise<Acustico | null> {
  const { d, c } = x;
  c.aoPasso("repetindo");
  const padrao = d.contextoPadrao();
  x.abertos.push({ fechar: () => void padrao.close().catch(() => undefined) });
  if ((await subir(padrao)) !== "running") return null;
  return (await fase({ ctx: padrao, stream, d, c, aoPasso: () => undefined })).acustico;
}

/**
 * Se o tom não voltou no modo escolhido, repete uma vez com o contexto padrão: se com ele funciona, achamos a causa (o modo de buffer da rota). A repetição é só um extra: um erro nela
 * (ex.: `new AudioContext()` recusado) não derruba o resultado; só o cancelamento sobe.
 */
export async function repetirComPadrao(x: Execucao, stream: MediaStream): Promise<Acustico | null> {
  try {
    return await repetirNoPadrao(x, stream);
  } catch (e) {
    if (e instanceof Cancelado) throw e;
    console.warn("diagnóstico de som: a repetição com o contexto padrão falhou", e);
    return null;
  }
}

/** A segunda etapa só roda com os tons detectados (então não há repetição pendente): ela prova que a SÍNTESE do app chega, não só o bipe. */
export async function etapaDaMusica(x: Execucao, alvo: AlvoDaMusica) {
  const terminarMemoria = comecarAmostragem(x);
  try {
    x.entrada.musica = await musica(x, alvo);
  } catch (e) {
    x.entrada.musica = falhaDaMusica(e);
  } finally {
    x.entrada.memoria = terminarMemoria();
  }
}

/** A etapa da música que falhou vira "inconclusivo", menos o cancelamento, que segue subindo. */
function falhaDaMusica(e: unknown) {
  if (e instanceof Cancelado) throw e;
  console.warn("diagnóstico de som: a etapa da música falhou", e);
  return { resultado: "inconclusivo" as const };
}
