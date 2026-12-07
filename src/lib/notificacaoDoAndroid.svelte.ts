import { untrack } from "svelte";
import { vizinhosDoHinoAtual } from "./alternarMidia";
import { gravacaoTocando, tituloDaGravacao } from "./gravacaoTocando.svelte";
import { textoDoMetronomo } from "./midiaVizinhos";
import { metronomo } from "./metronomo.svelte";
import { reproducao } from "./reproducao.svelte";
import { informarNavegacaoDoHino, informarProgressoDoHino, informarTextoDoMetronomo, sincronizarServico } from "./servico";

/** Os efeitos que levam o hino, a gravação da lista e o metrônomo à notificação do Android (serviço em primeiro plano, progresso, anterior e seguinte). Chamar na inicialização do layout. */
export function usarNotificacaoDoAndroid(): void {
  usarServico();
  usarProgressoDaGravacao();
  usarNavegacao();
  usarTextoDoMetronomo();
  usarProgressoDoHino();
}

/** O que o serviço em primeiro plano mostra: a gravação da lista, se é ela que está à mão, senão o hino. */
function estadoDoServico() {
  const gravacao = gravacaoTocando.atual;
  const daGravacao = gravacao !== null && gravacaoTocando.estado !== "parado" && gravacaoTocando.estado !== "carregando";
  if (daGravacao) return { tocando: gravacaoTocando.estado === "tocando", titulo: tituloDaGravacao(gravacao), pausado: gravacaoTocando.estado === "pausado" };
  return { tocando: reproducao.estado === "tocando", titulo: reproducao.atual?.titulo ?? "", pausado: reproducao.estado === "pausado" };
}

function usarServico(): void {
  // No Android, o serviço em primeiro plano segura o app vivo enquanto um hino toca (I-22); fora dele a ponte não existe e isto não faz nada.
  // Hino e gravação da lista nunca tocam juntos: um único efeito liga o serviço para o que estiver à mão (chamar de dois lugares faria um desligar o do outro).
  $effect(() => sincronizarServico(estadoDoServico()));
}

function usarProgressoDaGravacao(): void {
  // A barra da notificação para a gravação: posição e duração ao começar, pausar e saltar (o Android anda a bolinha entre uma chamada e outra).
  $effect(() => {
    const g = gravacaoTocando;
    void g.revisao;
    if (g.atual === null || (g.estado !== "tocando" && g.estado !== "pausado")) return;
    informarProgressoDoHino(untrack(() => g.decorrido), g.duracao);
  });
}

function usarNavegacao(): void {
  // Os botões "anterior" e "seguinte" da notificação: só aparecem se o hino que toca tem vizinho na lista. Vem DEPOIS do efeito do serviço (que o liga).
  $effect(() => {
    if (reproducao.estado === "parado") return informarNavegacaoDoHino(false, false); // sem hino (ou com uma gravação da lista tocando): nada de anterior nem seguinte
    const v = vizinhosDoHinoAtual();
    informarNavegacaoDoHino(v.anterior !== null, v.proximo !== null);
  });
}

function usarTextoDoMetronomo(): void {
  // A segunda linha da notificação com o metrônomo (andamento e compasso), atualizada ao mudar um deles.
  $effect(() => {
    if (metronomo.ligado || metronomo.pausado) informarTextoDoMetronomo(textoDoMetronomo(metronomo.bpm, metronomo.compasso));
  });
}

function usarProgressoDoHino(): void {
  // A barra de progresso da notificação: manda a posição e a duração ao começar, pausar, saltar (`revisaoDoPonto`) e mudar o andamento (a duração muda); entre uma chamada e outra o próprio Android
  // anda a bolinha. Vem DEPOIS do efeito acima (o serviço liga antes de receber o progresso). A posição é lida sem depender dela: o `decorrido` anda a cada 200 ms e não deve disparar isto.
  $effect(() => {
    const estado = reproducao.estado;
    const duracao = reproducao.duracao;
    void reproducao.revisaoDoPonto;
    void reproducao.atual; // outro hino (ou a mesma vez de novo) recomeça em 0 sem passar por "parado": o Android esqueceu o progresso ao iniciar e precisa do novo
    if (estado === "parado") return;
    informarProgressoDoHino(untrack(() => reproducao.decorrido), duracao);
  });
}
