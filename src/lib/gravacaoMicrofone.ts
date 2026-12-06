// O começo da gravação: pedir o microfone ao gravador e ligar os ouvintes (notificação, serviço, página escondida). Separado de `gravacaoEmCurso.svelte.ts`.
import type { FiltroDeRuido } from "./filtroDeRuido";
import { motivoDoErro, type Gravador } from "./gravador";
import type { Dependencias, ResultadoDeIniciar } from "./gravacaoEmCursoDeps";

/** Ouvintes que a gravação liga ao começar (botão da notificação, falha do serviço, página escondida); a classe só fornece o que eles consultam. */
export type DonoDosOuvintes = {
  gravando: boolean;
  protegida: boolean;
  /** A gravação saiu do hino (I-49) e exige o serviço do Android: sem ele não pode seguir. */
  exigirServico: boolean;
  /** Sinal reativo da recusa do serviço, lido por quem tocou o hino junto (desfaz o hino e avisa). */
  servicoRecusou: boolean;
  guardada: boolean;
  parar: () => Promise<void>;
};

/** O serviço falhou: sem ele a gravação não está protegida. A recusa de verdade chega aqui, depois de `ligar()` ter dito que sim (o `startForeground` falha no Android 12+ ou sem a permissão): quem exigia o serviço não grava sem ele. */
function aoFalharOServico(d: Dependencias, dono: DonoDosOuvintes): void {
  dono.protegida = false;
  if (dono.exigirServico && dono.gravando) return void recusar(dono);
  if (dono.gravando && d.pagina.escondida()) void dono.parar();
}

/** Liga os ouvintes da gravação em curso e devolve o que os desfaz, na mesma ordem de antes. */
export function ligarOuvintes(d: Dependencias, dono: DonoDosOuvintes): (() => void)[] {
  // O app já estava em segundo plano quando o microfone chegou (a permissão já estava dada e a pessoa saiu antes): o evento de esconder já passou.
  // Espera um instante antes de parar, porque o diálogo de permissão do Android também esconde a página por um momento.
  if (d.pagina.escondida() && !dono.protegida) setTimeout(() => (dono.gravando && d.pagina.escondida() ? void dono.parar() : undefined), 1000);
  return [
    // O botão "Parar" da notificação do Android.
    d.servico.aoParar(() => {
      if (dono.gravando) void dono.parar();
    }),
    // O serviço do Android não subiu (a ponte avisa depois de já ter dito que sim): sem ele a gravação não está protegida. Com a página escondida o microfone já se foi, então para e guarda o que houver.
    d.servico.aoFalhar(() => aoFalharOServico(d, dono)),
    // App em segundo plano: para uma gravação EM CURSO e devolve o microfone, a menos que o Android a tenha assumido com o serviço (`protegida`).
    d.pagina.aoMudar(() => {
      if (d.pagina.escondida() && dono.gravando && !dono.protegida) void dono.parar();
    }),
  ];
}

/** Pede o microfone ao gravador. Devolve o filtro que falhou (se falhou) ou, se o pedido deu erro, o resultado de `iniciar` pronto. `aindaVale` diz se a pessoa não mandou parar nem saiu no meio. */
export async function pedirMicrofone(gravador: Gravador, { filtro, aindaVale }: { filtro: FiltroDeRuido; aindaVale: () => boolean }): Promise<{ filtroFalhou: FiltroDeRuido | null } | { erro: ResultadoDeIniciar }> {
  try {
    const aplicado = await gravador.iniciar({ filtro }); // `filtro` já é o valor fixado no toque: a pessoa pode mexer na escolha enquanto o microfone e o filtro carregam
    return { filtroFalhou: aplicado !== filtro && aindaVale() ? filtro : null }; // o filtro neural não carregou: a gravação segue sem filtro
  } catch (e) {
    console.warn("gravador: não foi possível gravar", e);
    return {
      erro: {
        cancelada: !aindaVale(),
        erro: aindaVale() ? motivoDoErro(e) : null,
        filtroFalhou: null,
      },
    };
  }
}

/** Para a gravação que exigia o serviço e perdeu: o que já entrou fica guardado, mas sem o retorno de "guardada" (a pessoa vê a recusa, e não os dois). */
async function recusar(dono: DonoDosOuvintes): Promise<void> {
  dono.servicoRecusou = true;
  await dono.parar();
  dono.guardada = false;
}
