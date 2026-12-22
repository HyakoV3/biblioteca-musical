// O estado da reprodução global (o que a tela vê e o que só o motor sabe), o relógio, os ajustes de cada hino e o `parar`.
// Separado de `reproducao.svelte.ts` para que o tocar/pausar e o reagendar/irPara dividam o mesmo estado sem se importarem em círculo.
import { biblioteca, type Hino } from "./biblioteca.svelte";
import { idDoHinarioDe } from "./hinario/todos";
import { lerVoz } from "./preferencias";
import { chaveDoSolo } from "./soloPorHino";
import { soloInicial } from "./soloPadrao";
import { Sintetizador } from "./sintetizador";
import { configInicial, type Agendado, type Config, type Estado, type Tocando } from "./reproducaoPlano";
import { FOLGA_S, dobrarNoLaco, type Laco, type LacoAgendado } from "./reproducaoLaco";
import { avancarVolta, blocoSeguinte, dobrarSubindo } from "./reproducaoLacoSubida";
import type { Subida } from "./reproducaoRampa";

export const sint = new Sintetizador();
export const configs = new Map<number, Config>();

/** O que a tela lê (reativo). */
export const est = $state<{
  atual: Tocando | null;
  estado: Estado;
  decorrido: number;
  /**
   * Sobe a cada vez que o som termina de ser reagendado (arrastar a barra, retomar depois de mexer em tom ou andamento). O `decorrido` muda ANTES
   * (a barra já mostra o ponto escolhido) e depois volta ao mesmo valor, então quem lê a posição estando pausado (o destaque da partitura, I-12) não
   * ficaria sabendo que o som já está no ponto novo; este contador avisa.
   */
  revisaoDoPonto: number;
  duracao: number;
  /** Texto do último erro ao iniciar o áudio (vazio se não houve). */
  erro: string;
  /** Hino cujo painel Ouvir está aberto na tela (o miniplayer some para não duplicar controles). */
  painelNumero: number | null;
  /** I-16: o trecho que repete (em batidas do hino), ou nulo sem laço. Some ao parar, ao tocar outra parte ou hino e ao buscar fora dele. */
  laco: Laco | null;
  /** I-16: sobe cada vez que uma busca FORA do trecho desliga o laço (a tela avisa). */
  lacoDesligadoPelaBusca: number;
  /** I-66: a escolha do laço que sobe aos poucos, ou nula (o laço de sempre). Some junto com o laço. */
  subida: Subida | null;
  /** I-66: a volta absoluta do laço que sobe (0 é a primeira), a que a tela lê como "volta N · X%". */
  lacoVolta: number;
}>({ atual: null, estado: "parado", decorrido: 0, revisaoDoPonto: 0, duracao: 0, erro: "", painelNumero: null, laco: null, lacoDesligadoPelaBusca: 0, subida: null, lacoVolta: 0 });

/** O que só o motor usa (não reativo). */
export const motor: {
  agendado: Agendado | null;
  relogio: ReturnType<typeof setInterval> | null;
  trocando: boolean;
  // Muda a cada `parar()`. Quem está esperando o áudio (tocar, reagendar) guarda o número de quando começou: se mudou ao voltar,
  // a pessoa tocou em Parar nesse meio tempo, então o som que acabou de ser agendado é silenciado em vez de começar a tocar.
  geracao: number;
  // A última posição pedida no slider enquanto um reagendamento estava em curso (aplicada ao terminar, em vez de descartada).
  buscaPendente: number | null;
  laco: LacoAgendado | null;
} = { agendado: null, relogio: null, trocando: false, geracao: 0, buscaPendente: null, laco: null };

export function pararRelogio() {
  if (motor.relogio) clearInterval(motor.relogio);
  motor.relogio = null;
}

export function iniciarRelogio() {
  pararRelogio();
  motor.relogio = setInterval(() => {
    est.decorrido = audivelNoHino(); // o que se OUVE: a mesma régua do karaokê (REP-007)
    if (est.laco) seguirLaco(est.laco);
    else if (est.decorrido >= est.duracao + 0.15) parar(); // terminou sozinho (com laço, nunca)
  }, 200);
}

/** Segundos por batida do som agendado (1 sem nada agendado). */
const segPorBatida = () => (motor.agendado ? 60 / motor.agendado.andamento : 1);

/**
 * O tempo do agendamento (s, só anda para a frente) levado ao hino: sem laço, ele mesmo; com laço, dobrado no trecho (`dobrarNoLaco`).
 * É a ÚNICA dobra: a barra, o ponto (karaokê e partitura), a pausa e o reagendar leem a posição por aqui.
 */
export function noHino(t: number): number {
  if (!est.laco) return t;
  const seg = segPorBatida();
  const subindo = motor.laco?.subindo;
  if (subindo) return dobrarSubindo(t / seg, subindo).batida * seg; // I-66: voltas de larguras diferentes, dobra por trechos
  return dobrarNoLaco(t, { a: est.laco.a * seg, b: est.laco.b * seg });
}

/** O que se ouve agora, na régua do hino (com o laço, dobrado no trecho). */
export const audivelNoHino = () => noHino(sint.audivel());

/** A volta ABSOLUTA do laço que sobe no instante que o relógio do áudio marca (0 sem subida): o degrau vem do motor, não da batida dobrada. */
export function voltaAbsoluta(): number {
  const subindo = motor.laco?.subindo;
  return subindo ? dobrarSubindo(sint.audivel() / segPorBatida(), subindo).volta : 0;
}

/** A cada tique, com laço: avisa cada volta (`revisaoDoPonto`, para quem só se ressincroniza num salto) e agenda o bloco seguinte antes de faltar `FOLGA_S`. */
function seguirLaco(laco: Laco) {
  const l = motor.laco;
  if (!l) return;
  const seg = segPorBatida();
  if (avancarVolta(l, { laco, batidas: sint.audivel() / seg })) {
    est.lacoVolta = l.volta; // só a subida a lê
    est.revisaoDoPonto++;
  }
  if (sint.decorrido() < l.ate * seg - FOLGA_S) return;
  const proximo = blocoSeguinte(l);
  sint.acrescentar(proximo.bloco, l.ate);
  l.ate += proximo.passo;
}

/** Esquece o laço (sem reagendar: quem chama reagenda ou para). */
export function esquecerLaco() {
  est.laco = null;
  est.subida = null;
  est.lacoVolta = 0;
  motor.laco = null;
}

/** Onde o atalho "Só a minha voz" (I-67) deste hino fica lembrado: o hinário instalado e o número. */
export const chaveDoSoloDe = (hino: Hino) => chaveDoSolo(idDoHinarioDe(hino.numero), hino.numero);

/** Ajustes do hino; criados na primeira vez a partir das preferências salvas de cada voz e do atalho lembrado para ele. */
export function config(hino: Hino): Config {
  const existente = configs.get(hino.numero);
  if (existente) return existente;
  const nomes = hino.vozes.map((v) => v.nome);
  const nova = $state<Config>(
    configInicial(
      hino,
      nomes.map((nome) => lerVoz(nome)),
      soloInicial(chaveDoSoloDe(hino), nomes),
    ),
  );
  configs.set(hino.numero, nova);
  return nova;
}

export function parar() {
  motor.geracao++;
  motor.buscaPendente = null;
  pararRelogio();
  sint.parar();
  est.estado = "parado";
  est.decorrido = 0;
  est.duracao = 0;
  est.atual = null;
  motor.agendado = null;
  esquecerLaco();
}
