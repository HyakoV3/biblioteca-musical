<script lang="ts">
  import { onMount } from "svelte";
  import Aviso from "./Aviso.svelte";
  import type { Hino } from "./biblioteca.svelte";
  import { escutaDoMicrofone } from "./escutaDoMicrofone.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { decidirGravarComOHino, gravarComOHino, type Atores, type Desfecho } from "./gravarComOHino";
  import { i18n } from "./i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import { lerFiltroDeRuido } from "./preferencias";
  import { reproducao } from "./reproducao.svelte";
  import { foneConectado } from "./servico";
  import { servicoDeGravacaoExiste } from "./gravacaoEmCursoDeps";
  import { textoDoErroDeGravar } from "./textoDoErroDeGravar";

  // "Gravar com este hino" (I-49, fase 2: D), no painel Ouvir, junto do controle de tocar: um toque dá play no hino e começa a gravar (com contexto, I-38); outro toque (ou o Parar da faixa) para.
  // O que fazer vem de `decidirGravarComOHino` (função pura, com testes); aqui só se liga ao app e se mostra. Sem fone vira só "Gravar", sem tocar o hino, e a linha de baixo explica por quê.
  let { hino }: { hino: Hino } = $props();
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  // O fone não tem evento: lido ao abrir, de tempos em tempos (a pessoa liga o fone com a tela aberta) e, de novo, no toque.
  let fone = $state(foneConectado());
  let trabalhando = $state(false);
  let desfecho = $state<Desfecho | null>(null);
  /** Só para o leitor de tela: "Gravação começada" (a de "guardada" vem de RetornoDaGravacao). */
  let anuncio = $state("");
  const estadoDoHino = $derived(reproducao.atual?.numero === hino.numero ? reproducao.estado : "parado");
  const decisao = $derived(decidirGravarComOHino({ gravando: emCurso.gravando, fone, escutando: escutaDoMicrofone.ouvindo, hino: estadoDoHino }));
  const rotulo = $derived(decisao.tipo === "parar" ? t("gravarhino.parar") : fone ? t("gravarhino.gravar_com") : t("gravarhino.gravar"));
  const explicacao = $derived(decisao.tipo === "bloqueado" ? t("gravarhino.escutando") : decisao.tipo === "gravar" && decisao.hino === "nao-tocar" ? t("gravarhino.sem_fone") : "");

  onMount(() => {
    const id = setInterval(() => (fone = foneConectado()), 2000);
    return () => clearInterval(id);
  });

  const atores = (): Atores => ({
    hino: {
      iniciar: () => reproducao.alternar(hino, "tudo"),
      continuar: () => reproducao.continuar(),
      parar: () => reproducao.parar(),
      pausar: () => reproducao.pausar(),
      tocando: () => reproducao.estado === "tocando" && reproducao.atual?.numero === hino.numero,
    },
    gravar: (opcoes) => emCurso.alternar(lerFiltroDeRuido(), opcoes),
    servicoExiste: servicoDeGravacaoExiste(),
  });

  async function aoTocar() {
    if (trabalhando || emCurso.ocupado) return;
    fone = foneConectado(); // a decisão abaixo usa o fone de agora
    const d = decisao;
    desfecho = null;
    anuncio = "";
    if (d.tipo === "parar") await emCurso.alternar(lerFiltroDeRuido());
    if (d.tipo !== "gravar") return;
    trabalhando = true;
    try {
      desfecho = await gravarComOHino(d.hino, atores());
      if (desfecho.tipo === "gravando") anuncio = t("gravarhino.comecou");
    } finally {
      trabalhando = false;
    }
  }

  /** A chave do texto do erro do último toque, se houve (cancelar não é erro). */
  const erroDoDesfecho = $derived.by(() => {
    if (desfecho?.tipo === "servico-recusou") return t("gravarhino.servico_recusou");
    if (desfecho?.tipo === "nao-tocou") return t("gravarhino.nao_tocou");
    const erro = desfecho?.tipo === "nao-comecou" ? desfecho.resultado.erro : null;
    return erro ? t(textoDoErroDeGravar[erro]) : "";
  });
</script>

<div class="gravar-com-hino">
  <button id="gravar-com-hino" class="botao grande-gravar" disabled={decisao.tipo === "bloqueado" || trabalhando} aria-describedby={explicacao ? "gravar-com-hino-ajuda" : undefined} onclick={aoTocar}>
    <Icone nome={decisao.tipo === "parar" ? "stop" : "microfone"} tamanho={22} />
    <span>{rotulo}</span>
  </button>
  {#if explicacao}<p id="gravar-com-hino-ajuda" class="meta ajuda">{explicacao}</p>{/if}
  {#if erroDoDesfecho}<Aviso tipo="erro">{erroDoDesfecho}</Aviso>{/if}
  <p class="so-leitor" role="status">{anuncio}</p>
</div>

<style>
  .gravar-com-hino { display: grid; gap: var(--espaco); }
  .grande-gravar { display: flex; align-items: center; justify-content: center; gap: var(--espaco); width: 100%; box-sizing: border-box; min-height: var(--toque); }
  .ajuda { margin: 0; }
</style>
