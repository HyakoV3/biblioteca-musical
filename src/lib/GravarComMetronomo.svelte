<script lang="ts">
  import GravarCom from "./GravarCom.svelte";
  import { metronomo } from "./metronomo.svelte";
  import { reproducao } from "./reproducao.svelte";

  // "Metrônomo e gravar", na aba Metrônomo: o círculo da pílula `[ Iniciar | ● ]`. Com fone liga o clique e grava; sem fone fica DESLIGADO (o clique do alto-falante entraria na gravação).
  // Parar a gravação para também o clique (o clique sozinho, depois de gravar, não faz falta).
  const estado = $derived(metronomo.ligado ? "tocando" : "parado");
  const ligar = async () => {
    reproducao.parar(); // um som de cada vez: o hino que tocava não toca junto do clique
    await metronomo.iniciar();
  };
  const fonte = {
    iniciar: ligar,
    continuar: ligar,
    parar: () => metronomo.parar(),
    pausar: async () => metronomo.parar(),
    tocando: () => metronomo.ligado,
  };
</script>

<GravarCom id="gravar-com-metronomo" {estado} {fonte} semFone="desabilitar" pararTudo={true} ajudaVisivel={false}
  textos={{ gravarCom: "gravarmetro.gravar_com", gravar: "gravarhino.gravar", parar: "gravarhino.parar", semFone: "gravarmetro.sem_fone", naoTocou: "gravarmetro.nao_tocou" }} />
