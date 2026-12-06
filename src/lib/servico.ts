// Ponte com o serviço de reprodução do Android (I-22): enquanto um hino toca, um serviço em primeiro plano (com notificação) segura o app vivo
// para o som não parar com a tela bloqueada ou o app em segundo plano. O lado Android é `ServicoAudio.kt` e a ponte `PonteServico.kt`, exposta à
// WebView como `window.BmServico`. Fora do Android (navegador, computador, testes) a ponte não existe e tudo aqui não faz nada.

import { passoDoServico, type PassoDoServico } from "./servicoPasso";
import { desligarPelaPonte, ligarPelaPonte, ponte, type Ponte } from "./servicoPonte";

export { estadoDoAudio } from "./servicoEstadoAudio";
export * from "./servicoAvisos";

let ligadoCom: string | null = null;

/** O que o serviço sabe do hino: o título com que foi ligado e se está pausado (a notificação fica, com o botão "Tocar"). */
let hinoPausadoNoServico = false;

/**
 * Liga o serviço quando o hino passa a tocar, atualiza o título da notificação se o hino mudou, deixa a notificação com o botão "Tocar" quando o hino
 * está `pausado` (I-47) e a desliga ao parar ou terminar. Chamar de novo com o mesmo estado não faz nada. Uma falha da ponte nunca derruba o som: vai para o console.
 */
export function sincronizarServico(tocando: boolean, titulo: string, pausado = false): void {
  const situacao = { tocando, pausado, titulo, ligadoCom, jaPausado: hinoPausadoNoServico };
  try {
    aplicarPasso(passoDoServico(situacao), titulo);
  } catch (e) {
    console.warn("servico: a ponte do serviço de reprodução falhou", e);
  }
}

/** O que cada passo faz na ponte (e o que o serviço passa a saber do título). Ao pausar, uma ponte sem `pausar` (APK antigo) solta o serviço como antes. */
const ACOES: Record<Exclude<PassoDoServico, "nada">, (p: Ponte | null, titulo: string) => void> = {
  ligar: (p, titulo) => {
    p?.iniciar(titulo);
    ligadoCom = titulo;
  },
  pausar: (p) => {
    if (p?.pausar) p.pausar("hino");
    else p?.parar();
  },
  parar: (p) => {
    p?.parar();
    ligadoCom = null;
  },
};

/** Manda o passo à ponte e guarda o que o serviço sabe agora. */
function aplicarPasso(passo: PassoDoServico, titulo: string): void {
  if (passo === "nada") return;
  ACOES[passo](ponte(), titulo);
  hinoPausadoNoServico = passo === "pausar";
}

/** O metrônomo foi pausado: o serviço e a notificação ficam, com o botão "Tocar" (sem a ponte nova, solta o serviço como antes). */
export function pausarServicoDoMetronomo(): void {
  try {
    const p = ponte();
    if (p?.pausar) p.pausar("metronomo");
    else desligarServicoDoMetronomo();
  } catch (e) {
    console.warn("servico: a ponte do serviço do metrônomo falhou", e);
  }
}

/**
 * O Gravador começou a gravar: liga o serviço com o tipo microfone, para a gravação seguir com a tela bloqueada ou o app em segundo plano.
 * Devolve `true` se o Android assumiu a gravação (aí o app NÃO deve parar de gravar ao sair da tela); fora do Android, ou se a ponte falhar,
 * devolve `false` e o app continua parando a gravação ao ir para segundo plano (o navegador tira o microfone da página escondida).
 */
export const ligarServicoDeGravacao = (): boolean => ligarPelaPonte("iniciarGravacao", "de gravação");

/** A gravação terminou (ou nunca começou): solta o serviço. Sem efeito fora do Android. */
export const desligarServicoDeGravacao = (): void => desligarPelaPonte("pararGravacao", "de gravação");

/**
 * Há um fone de ouvido (com fio, USB ou Bluetooth) ligado? Com ele o hino pode tocar enquanto o Gravador grava, porque o som não volta ao microfone.
 * Fora do Android, ou se a ponte falhar, devolve `false` (o app trata como sem fone: um som de cada vez).
 */
export function foneConectado(): boolean {
  try {
    return ponte()?.temFone?.() === true;
  } catch (e) {
    console.warn("servico: não deu para saber se há fone", e);
    return false;
  }
}

/**
 * O metrônomo ligou: liga o serviço em primeiro plano (tipo mídia, wake lock sem limite) para o clique seguir com a tela bloqueada. Devolve `true` se o Android o assumiu;
 * fora do Android, ou com uma ponte antiga, devolve `false` (o clique segue só enquanto a página tiver os temporizadores).
 */
export const ligarServicoDoMetronomo = (): boolean => ligarPelaPonte("iniciarMetronomo", "do metrônomo");

/** O metrônomo parou: solta o serviço (ele só se encerra se hino e gravação também estão parados). */
export const desligarServicoDoMetronomo = (): void => desligarPelaPonte("pararMetronomo", "do metrônomo");

/**
 * De onde o som sai agora: "usb", "fio" (3,5 mm), "bluetooth" ou "alto-falante". Fora do Android, sem a ponte (um APK antigo) ou se ela falhar,
 * devolve `null` (quem chama trata como alto-falante).
 */
export function rotaDeSaida(): string | null {
  try {
    return ponte()?.rotaDeSaida?.() ?? null;
  } catch (e) {
    console.warn("servico: não deu para saber a rota de saída", e);
    return null;
  }
}

/**
 * Pede ao Android para não apagar a tela (`FLAG_KEEP_SCREEN_ON` da janela) enquanto `ligar` for verdadeiro; falso devolve a tela ao tempo do sistema.
 * Fora do Android, ou com uma ponte antiga, não faz nada.
 */
export function manterTelaLigada(ligar: boolean): void {
  try {
    ponte()?.manterTela?.(ligar);
  } catch (e) {
    console.warn("servico: a ponte da tela ligada falhou", e);
  }
}

/**
 * Manda ao Android o progresso do hino (posição e duração, em segundos) para a barra da notificação. Chamar ao começar, pausar, saltar e mudar o andamento: entre uma chamada e outra o
 * próprio Android anda a bolinha (estado "tocando"). Sem a ponte, com um APK antigo (sem `progresso`) ou com valores que não são números, não faz nada; uma falha vai para o console.
 */
export function informarProgressoDoHino(posicaoS: number, duracaoS: number): void {
  try {
    const p = ponte();
    if (!p?.progresso || !Number.isFinite(posicaoS) || !Number.isFinite(duracaoS) || duracaoS <= 0) return;
    p.progresso(Math.round(Math.max(0, Math.min(posicaoS, duracaoS)) * 1000), Math.round(duracaoS * 1000));
  } catch (e) {
    console.warn("servico: não deu para informar o progresso do hino", e);
  }
}

/**
 * Diz ao Android se o hino que toca tem anterior e seguinte na lista (I-47): só então a notificação mostra esses botões (e o duplo toque do fone vale como "próximo").
 * Sem a ponte, com um APK antigo (sem `navegacao`) ou com falha, não faz nada.
 */
export function informarNavegacaoDoHino(anterior: boolean, proximo: boolean): void {
  try {
    ponte()?.navegacao?.(anterior, proximo);
  } catch (e) {
    console.warn("servico: não deu para informar a navegação do hino", e);
  }
}

/** Manda ao Android a segunda linha da notificação com o metrônomo (andamento e compasso, ver `textoDoMetronomo`). Mesmas regras de `informarNavegacaoDoHino`. */
export function informarTextoDoMetronomo(texto: string): void {
  try {
    ponte()?.textoDoMetronomo?.(texto);
  } catch (e) {
    console.warn("servico: não deu para informar o texto do metrônomo", e);
  }
}

