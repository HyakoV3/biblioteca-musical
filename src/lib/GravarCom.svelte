<script lang="ts">
  import { onMount, untrack } from "svelte";
  import Aviso from "./Aviso.svelte";
  import { escutaDoMicrofone } from "./escutaDoMicrofone.svelte";
  import { chamadaDaTroca } from "./chamadaDaTroca.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { decidirGravarComOHino, desfazerDoHino, gravarComOHino, type Atores, type ComOHino, type Decisao, type Desfecho } from "./gravarComOHino";
  import type { Estado } from "./reproducaoPlano";
  import { i18n } from "./i18n/index.svelte";
  import Icone from "./Icone.svelte";
  import { lerFiltroDeRuido } from "./preferencias";
  import { foneConectado } from "./servico";
  import { servicoDeGravacaoExiste } from "./gravacaoEmCursoDeps";
  import { textoDoErroDeGravar } from "./textoDoErroDeGravar";

  // "Gravar com o som" (I-49, fase 2: D): o círculo de gravar que também liga o som da fonte (o hino, no Ouvir; o clique, no Metrônomo): um toque liga a fonte e começa a gravar
  // (com contexto, I-38); outro toque para a gravação (e, com `pararTudo`, a fonte também). O que fazer vem de `decidirGravarComOHino` (função pura, com testes); aqui só se liga ao app e se mostra.
  // Sem fone: `semFone="gravar"` só grava, sem a fonte (o hino); `"desabilitar"` desliga o círculo (o metrônomo). O Metrônomo e o Ouvir explicam por quê só para o leitor de tela (`ajudaVisivel`; ver docs/roadmap-ideas.md, "Textos já removidos").
  type Chave = Parameters<typeof i18n.t>[0];
  type Textos = { gravarCom: Chave; gravar: Chave; parar: Chave; semFone: Chave; naoTocou: Chave };
  let { id, estado, fonte, textos, semFone, pararTudo, ajudaVisivel }: { id: string; estado: Estado; fonte: Atores["hino"]; textos: Textos; semFone: "gravar" | "desabilitar"; pararTudo: boolean; ajudaVisivel: boolean } = $props();
  const t = (c: Chave, p?: Record<string, string | number>) => i18n.t(c, p);

  // O fone não tem evento: lido ao abrir, de tempos em tempos (a pessoa liga o fone com a tela aberta) e, de novo, no toque.
  let fone = $state(foneConectado());
  let trabalhando = $state(false);
  let desfecho = $state<Desfecho | null>(null);
  /** Só para o leitor de tela: "Gravação começada" (a de "guardada" vem de RetornoDaGravacao). */
  let anuncio = $state("");
  const decisao = $derived(decidirGravarComOHino({ gravando: emCurso.gravando, fone, escutando: escutaDoMicrofone.ouvindo, hino: estado }));
  const semSom = $derived(decisao.tipo === "gravar" && decisao.hino === "nao-tocar");
  const rotulo = $derived(decisao.tipo === "parar" ? t(textos.parar) : fone ? t(textos.gravarCom) : t(textos.gravar));
  const explicacao = $derived(decisao.tipo === "bloqueado" ? t("gravarhino.escutando") : semSom ? t(textos.semFone) : "");
  // Ocupado (microfone em uso, ou um toque em andamento): `disabled` de verdade. Sem fone (`"desabilitar"`): `aria-disabled`, para o toque ainda chegar e chamar o botão de troca rápida.
  const ocupado = $derived(decisao.tipo === "bloqueado" || trabalhando);
  const semFoneDesligado = $derived(semFone === "desabilitar" && semSom);

  onMount(() => {
    const id = setInterval(() => (fone = foneConectado()), 2000);
    return () => clearInterval(id);
  });

  // O que o último toque fez com a fonte: se o Android recusar o serviço depois de a gravação começar, é isto que se desfaz.
  let comOHino: ComOHino | null = null;

  /** O serviço foi recusado com a gravação já em curso (`emCurso` a parou): avisa e devolve a fonte ao que era antes do toque. */
  async function aoRecusarOServico() {
    emCurso.servicoRecusou = false;
    const desfazer = comOHino ? desfazerDoHino(comOHino) : null;
    comOHino = null;
    anuncio = "";
    desfecho = { tipo: "servico-recusou" };
    if (desfazer === "parar") fonte.parar();
    else if (desfazer === "pausar") await fonte.pausar();
  }
  $effect(() => {
    if (emCurso.servicoRecusou) void untrack(aoRecusarOServico);
  });

  const atores = (): Atores => ({
    hino: fonte,
    gravar: (opcoes) => emCurso.alternar(lerFiltroDeRuido(), opcoes),
    servicoExiste: servicoDeGravacaoExiste(),
  });

  /** Para a gravação (e, no Metrônomo, o clique também). */
  async function pararGravacao() {
    await emCurso.alternar(lerFiltroDeRuido());
    if (pararTudo && !emCurso.gravando) fonte.parar(); // só se a gravação de fato parou (`alternar` não faz nada se já está ocupado)
  }

  /** Liga a fonte (se preciso) e começa a gravar; o `desfecho` diz como terminou. */
  async function gravarComAFonte(c: ComOHino) {
    trabalhando = true;
    comOHino = c;
    try {
      const r = await gravarComOHino(c, atores());
      if (r.tipo !== "gravando" || emCurso.gravando) desfecho = r; // se o serviço já foi recusado no meio, o aviso da recusa não é trocado por "começada"
      if (desfecho?.tipo === "gravando") anuncio = t("gravarhino.comecou");
    } finally {
      trabalhando = false;
    }
  }

  async function aoTocar() {
    if (trabalhando || emCurso.ocupado) return;
    fone = foneConectado(); // a decisão abaixo usa o fone de agora
    if (ocupado) return;
    if (semFoneDesligado) return chamadaDaTroca.chamar(); // o Gravador grava sem o som junto: o botão de troca pisca para mostrar o caminho
    const d = decisao;
    desfecho = null;
    anuncio = "";
    await executar(d);
  }

  async function executar(d: Decisao) {
    if (d.tipo === "parar") await pararGravacao();
    else if (d.tipo === "gravar") await gravarComAFonte(d.hino);
  }

  /** A chave do texto do erro do último toque, se houve (cancelar não é erro). */
  const erroDoDesfecho = $derived.by(() => {
    if (desfecho?.tipo === "servico-recusou") return t("gravarhino.servico_recusou");
    if (desfecho?.tipo === "nao-tocou") return t(textos.naoTocou);
    const erro = desfecho?.tipo === "nao-comecou" ? desfecho.resultado.erro : null;
    return erro ? t(textoDoErroDeGravar[erro]) : "";
  });
</script>

<!-- O botão é o círculo da pílula `[ Tocar | ● ]` (o `extra` do Player, ou a linha do Metrônomo): fica na mesma linha do botão principal, para não gastar altura; o texto fica como rótulo e dica. As mensagens vão abaixo, em linha inteira. -->
<div class="gravar-com">
  <button {id} class="botao primario circulo-gravar" disabled={ocupado} aria-disabled={semFoneDesligado || undefined} aria-label={rotulo} title={rotulo} aria-describedby={explicacao ? `${id}-ajuda` : undefined} onclick={aoTocar}>
    {#if decisao.tipo === "parar"}<Icone nome="stop" tamanho={22} />{:else}<span class="bolinha" aria-hidden="true"></span>{/if}
  </button>
  {#if explicacao}<p id="{id}-ajuda" class="meta ajuda linha-cheia" class:so-leitor={!ajudaVisivel && decisao.tipo !== "bloqueado"}>{explicacao}</p>{/if}
  {#if erroDoDesfecho}<div class="linha-cheia"><Aviso tipo="erro">{erroDoDesfecho}</Aviso></div>{/if}
  <p class="so-leitor" role="status">{anuncio}</p>
</div>

<style>
  /* Os filhos viram itens da linha do Player (a linha do botão principal): o círculo ao lado do Play, as mensagens em linha inteira embaixo. */
  .gravar-com { display: contents; }
  .circulo-gravar { order: 1; flex: none; width: var(--toque-grande); padding: 0; border-radius: 0 var(--raio) var(--raio) 0; border-left: 0.0625rem solid color-mix(in srgb, var(--acento-texto) 40%, transparent); }
  /* O círculo de "gravar", em CSS (o conjunto de ícones não tem um); o rótulo para quem não vê vem do aria-label. */
  .circulo-gravar[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
  .bolinha { width: 1.3rem; height: 1.3rem; border-radius: 50%; background: currentColor; }
  .linha-cheia { order: 3; flex: 0 0 100%; }
  .ajuda { margin: 0; }
</style>
