// Tocar e pausar o hino da reprodução global (separado de `reproducao.svelte.ts`, que guarda a API pública e junta tudo).
import type { Hino } from "./biblioteca.svelte";
import { planoDaContagem } from "./contagemDeEntrada";
import { lerContagem, lerCliqueNoHino } from "./preferencias";
import { vozDeCliques } from "./cliqueDoHino";
import { i18n } from "./i18n/index.svelte";
import { reagendar } from "./reproducaoAgenda.svelte";
import { audivelNoHino, config, esquecerLaco, est, iniciarRelogio, motor, pararRelogio, sint } from "./reproducaoEstado.svelte";
import { descreverTocando, efetivo, mudou, planejar, type Config, type Parte, type Plano } from "./reproducaoPlano";

export async function tocar(hino: Hino, parte: Parte = "tudo") {
  if (motor.trocando) return;
  motor.trocando = true;
  esquecerLaco(); // outra parte ou outro hino (ou o mesmo de novo, do começo): o laço não vale para ele (I-16)
  est.erro = "";
  const g = motor.geracao;
  try {
    await iniciarSom(hino, parte);
  } catch (e) {
    falhouAoTocar(e, g);
  } finally {
    motor.trocando = false;
  }
}

/** Monta o que o sintetizador toca: as vozes (com a de cliques por último), a cópia dos ajustes, os volumes e a contagem de entrada. */
function montarSom(hino: Hino, { parte, c, plano }: { parte: Parte; c: Config; plano: Plano }) {
  // Os ajustes de quando o som foi agendado, em cópia: a configuração é viva e a pessoa pode mexer nela enquanto o áudio carrega.
  const copia = { andamento: c.andamento, transposicao: c.transposicao, instrumentos: [...c.instrumentos] };
  const daContagem = lerContagem() ? planoDaContagem(hino.compassos, hino.formula) : null; // I-68: só ao tocar do começo (aqui), nunca ao reagendar, continuar ou voltar no laço
  const clique = lerCliqueNoHino() ? vozDeCliques(hino, { plano, parte }) : null; // I-68: a voz de cliques vai por último, depois das vozes do hino
  const vozes = clique ? [...plano.vozes, clique] : plano.vozes;
  const contagem = { contagem: daContagem?.cliques ?? 0, contagemParcial: daContagem?.parcial, contagemPasso: daContagem?.passo };
  return { vozes, copia, volumes: hino.vozes.map((_, i) => efetivo(c, i)), contagem };
}

/** O som do hino: agenda, e só então (se Parar não foi tocado no meio) passa a "tocando". */
async function iniciarSom(hino: Hino, parte: Parte) {
  const g = motor.geracao; // chamada logo no começo de `tocar`: é a mesma geração que ele guardou
  const c = config(hino);
  const plano = planejar(hino, { parte, andamento: c.andamento });
  pararRelogio();
  const { vozes, copia, volumes, contagem } = montarSom(hino, { parte, c, plano });
  est.duracao = await sint.tocar(vozes, { ...copia, instrumentos: [...copia.instrumentos], volumes }, contagem);
  if (g !== motor.geracao) {
    sint.parar(); // Parar foi tocado enquanto o áudio iniciava: não deixa o som começar
    return;
  }
  est.atual = descreverTocando({ hino, parte, c, plano }, i18n.idioma);
  motor.agendado = { vozes, ...copia };
  est.decorrido = 0;
  est.estado = "tocando";
  iniciarRelogio();
  await reconciliar(hino, c);
}

/**
 * Reconcilia com o que a pessoa mexeu durante o carregamento: volume e mudo valem já (o `volumeAoVivo` ignorava a voz enquanto `atual` era nulo)
 * e, se andamento, tom ou instrumento mudaram, reagenda do começo com os ajustes de agora.
 */
async function reconciliar(hino: Hino, c: Config): Promise<void> {
  hino.vozes.forEach((_, i) => sint.volume(i, efetivo(c, i)));
  if (motor.agendado && mudou(c, motor.agendado)) await reagendar(0, false);
}

function falhouAoTocar(e: unknown, g: number) {
  sint.parar();
  // Parar foi tocado enquanto o áudio iniciava: o erro (se houve) é consequência disso, não um problema a mostrar.
  if (g !== motor.geracao) return;
  // O áudio não iniciou (ex.: o sistema bloqueou): volta ao estado parado e mostra o aviso.
  est.estado = "parado";
  est.atual = null;
  est.erro = String(e);
}

export async function pausar() {
  if (est.estado !== "tocando" || motor.trocando) return;
  const g = motor.geracao;
  await sint.pausar();
  if (g !== motor.geracao) return; // Parar foi tocado enquanto o áudio suspendia: não ressuscita o estado
  pararRelogio();
  est.decorrido = audivelNoHino();
  est.estado = "pausado";
}
