<script lang="ts">
  import type { Hino } from "./biblioteca.svelte";
  import GravarCom from "./GravarCom.svelte";
  import { reproducao } from "./reproducao.svelte";

  // "Gravar com este hino" (I-49, fase 2: D), no painel Ouvir: o círculo da pílula `[ Tocar | ● ]`. Com fone toca o hino e grava; sem fone só grava (o alto-falante entraria na gravação).
  // Parar a gravação NÃO para o hino (quem estuda com ele costuma querer ouvi-lo de novo).
  let { hino }: { hino: Hino } = $props();
  const estado = $derived(reproducao.atual?.numero === hino.numero ? reproducao.estado : "parado");
  const fonte = {
    iniciar: () => reproducao.alternar(hino, "tudo"),
    continuar: () => reproducao.continuar(),
    parar: () => reproducao.parar(),
    pausar: () => reproducao.pausar(),
    tocando: () => reproducao.estado === "tocando" && reproducao.atual?.numero === hino.numero,
  };
</script>

<GravarCom id="gravar-com-hino" {estado} {fonte} semFone="desabilitar" pararTudo={false} ajudaVisivel={false}
  textos={{ gravarCom: "gravarhino.gravar_com", gravar: "gravarhino.gravar", parar: "gravarhino.parar", semFone: "gravarhino.sem_fone", naoTocou: "gravarhino.nao_tocou" }} />
