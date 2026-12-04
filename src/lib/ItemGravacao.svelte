<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import { Confirmacao } from "./confirmacao.svelte";
  import { compartilharGravacao, contextoFoiCopiado, nomeDoArquivo, podeCompartilhar, tipoSemCodec } from "./compartilhar";
  import Icone from "./Icone.svelte";
  import { contextoValido, linhaDoFiltro, linhasDoContexto, resumoDoContexto, textoDoEnvio as montarTextoDoEnvio } from "./contexto";
  import { corrigirDuracao, formatarTamanho, formatarTempo, nomeDoFormato } from "./gravador";
  import { gravacoes, type MetaGravacao, type Mudancas } from "./gravacoes";
  import { i18n } from "./i18n/index.svelte";
  import { TITULO_MAX, cortarGrafemas } from "./metaGravacao";
  import { notacao } from "./notacao.svelte";
  import { nomeDaGravacao } from "./organizar";

  // Uma gravação da lista: nome (data e hora), duração, tamanho e formato, "Ouvir", "Enviar" (folha de compartilhamento do sistema) e "Apagar". O arquivo de áudio só é lido do armazenamento quando a pessoa toca
  // em "Ouvir" (a lista carrega só os metadados). Apagar pede confirmação: o primeiro toque muda o botão para "Apagar mesmo?" e o segundo apaga; sem o segundo toque em
  // 4 s o botão volta. Só uma gravação toca de cada vez (`tocandoId`); `aoTocar` avisa a lista e `aoApagar` pede para tirá-la.
  let {
    meta,
    tocandoId,
    aoTocar,
    aoApagar,
    aoParar,
    aoAtualizar,
    marca,
  }: {
    meta: MetaGravacao;
    tocandoId: string | null;
    aoTocar: (id: string) => void;
    aoApagar: (id: string) => void;
    /** O áudio pausou ou terminou: a lista deixa de considerá-la "tocando" (senão um filtro que a esconda a fixaria no topo sem som). */
    aoParar: (id: string) => void;
    /** Muda o nome ou a estrela (a lista grava e atualiza); devolve se deu certo. */
    aoAtualizar: (id: string, mudancas: Mudancas) => Promise<boolean>;
    marca?: "nova" | "tocando";
  } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  let url = $state<string | null>(null);
  let carregando = $state(false);
  let falhou = $state(false);
  const confirmacao = new Confirmacao();
  let audio = $state<HTMLAudioElement | null>(null);
  let destruido = false;

  const tr = (c: string, p?: Record<string, string | number>) => t(c as Parameters<typeof i18n.t>[0], p);
  /** O nome mostrado: o da pessoa, ou o padrão (com o hino ou o metrônomo e a data), derivado na hora. */
  const nome = $derived(nomeDaGravacao(meta, tr, i18n.idioma));
  const nomePadrao = $derived(nomeDaGravacao({ ...meta, titulo: undefined }, tr, i18n.idioma));

  // Renomear e favoritar (I-39).
  let editando = $state(false);
  let rascunho = $state("");
  let salvandoNome = $state(false);
  let erroAtualizar = $state(false);
  let botaoRenomear = $state<HTMLButtonElement | null>(null);
  function focar(el: HTMLInputElement) {
    el.focus();
    el.select();
  }
  function comecarRenomear() {
    rascunho = meta.titulo ?? "";
    erroAtualizar = false;
    editando = true;
  }
  /** Fecha a edição (Cancelar e Esc). Com um salvamento em andamento não fecha: o nome seria salvo mesmo depois de cancelar. */
  async function cancelarRenomear() {
    if (salvandoNome) return;
    erroAtualizar = false;
    await fechar();
  }
  async function fechar() {
    editando = false;
    await tick();
    botaoRenomear?.focus(); // o foco volta ao botão que abriu a edição
  }
  async function salvarNome() {
    if (salvandoNome) return;
    salvandoNome = true;
    erroAtualizar = false;
    const ok = await aoAtualizar(meta.id, { titulo: rascunho });
    salvandoNome = false;
    if (destruido) return;
    if (ok) await fechar();
    else erroAtualizar = true; // a edição segue aberta, com o aviso
  }
  /** O campo aceita no máximo `TITULO_MAX` caracteres visíveis: o que passar é cortado na hora, e a pessoa vê o corte (e não só ao salvar). */
  function aoDigitar(e: Event & { currentTarget: HTMLInputElement }) {
    const v = cortarGrafemas(e.currentTarget.value);
    if (v !== e.currentTarget.value) e.currentTarget.value = v;
    rascunho = v;
  }
  /** Enquanto a estrela grava, outro toque é ignorado: o valor novo vem do registro de agora, e dois toques rápidos pediriam o mesmo valor. */
  let salvandoEstrela = false;
  async function alternarFavorita() {
    if (salvandoEstrela) return;
    salvandoEstrela = true;
    erroAtualizar = false;
    try {
      const ok = await aoAtualizar(meta.id, { favorita: meta.favorita !== true });
      if (!ok && !destruido) erroAtualizar = true;
    } finally {
      salvandoEstrela = false;
    }
  }

  async function ouvir() {
    if (carregando) return;
    if (url) {
      void audio?.play().catch(() => {});
      return;
    }
    carregando = true;
    falhou = false;
    try {
      const blob = await gravacoes.blob(meta.id);
      if (destruido) return;
      if (!blob) throw new Error("sem arquivo");
      url = URL.createObjectURL(blob);
    } catch (e) {
      console.warn("gravador: não foi possível abrir a gravação", e);
      falhou = true;
    } finally {
      carregando = false;
    }
  }

  let enviando = $state(false);
  let falhouEnvio = $state(false);
  let contextoCopiado = $state(false);
  const sePodeEnviar = podeCompartilhar();
  const contexto = $derived(contextoValido(meta.contexto));
  const textoDoEnvio = $derived(contexto ? montarTextoDoEnvio(contexto, tr, i18n.idioma, { notacao: notacao.atual, filtro: meta.filtro }) : "");
  /** O resumo de uma linha no card e as linhas completas ao abrir (as mesmas do texto enviado, sem a formatação). */
  const resumo = $derived(contexto ? resumoDoContexto(contexto, tr) : "");
  const linhasContexto = $derived(contexto ? [...linhasDoContexto(contexto, tr, i18n.idioma, { notacao: notacao.atual }), ...linhaDoFiltro(meta.filtro, tr)] : []);
  /** O diálogo de envio só existe no DOM enquanto está aberto (com muitas gravações, um `<dialog>` por item pesaria à toa). */
  let dialogoAberto = $state(false);
  let dialogo = $state<HTMLDialogElement | null>(null);
  function modal(el: HTMLDialogElement) {
    el.showModal();
  }
  /** Fecha com `close()` (e não tirando o diálogo do DOM): só assim o navegador devolve o foco ao botão "Enviar". O `onclose` desmonta o diálogo. */
  function fecharDialogo() {
    if (dialogo) dialogo.close();
    else dialogoAberto = false;
  }

  /** Com contexto, pergunta antes (modal): enviar com o texto do que a pessoa ouvia, ou só o áudio. Sem contexto, envia direto. */
  function pedirEnvio() {
    if (enviando) return;
    if (contexto) dialogoAberto = true;
    else void enviar(false);
  }

  /** Abre a folha de compartilhamento do sistema com o arquivo desta gravação (lido do armazenamento só agora). */
  async function enviar(comContexto: boolean) {
    fecharDialogo();
    if (enviando) return;
    enviando = true;
    falhouEnvio = contextoCopiado = false;
    try {
      const blob = await gravacoes.blob(meta.id);
      if (!blob) throw new Error("sem arquivo");
      const r = await compartilharGravacao(blob, nomeDoArquivo(meta.criadaEm, meta.tipo), t("gravador.enviar_titulo"), comContexto ? textoDoEnvio : undefined);
      if (!destruido) [falhouEnvio, contextoCopiado] = [r === "erro", r === "ok" && comContexto && contextoFoiCopiado()];
    } catch (e) {
      console.warn("gravador: não foi possível enviar a gravação", e);
      if (!destruido) falhouEnvio = true;
    } finally {
      enviando = false;
    }
  }

  function apagar() {
    if (!confirmacao.pendente) {
      confirmacao.armar();
      return;
    }
    confirmacao.cancelar();
    aoApagar(meta.id);
  }

  /** O arquivo não toca (gravação quase vazia, corrompida, formato que a WebView não decodifica): explica e devolve o botão "Ouvir" para tentar de novo. */
  function aoFalhar() {
    falhou = true;
    if (url) URL.revokeObjectURL(url);
    url = null;
  }

  /**
   * Ação do <audio>: corrige a duração de um WebM sem ela, toca ao aparecer (a pessoa acabou de tocar em "Ouvir") e avisa a lista quando começa. Avisa a lista
   * ANTES de tocar: o evento "play" só chega numa tarefa depois, e nesse intervalo o `$effect` abaixo (que pausa quem não é o `tocandoId`) pausaria este áudio.
   */
  function player(el: HTMLAudioElement) {
    const desfazer = corrigirDuracao(el);
    const aoComecar = () => aoTocar(meta.id); // o usuário apertou play nos controles do player
    const aoPausar = () => aoParar(meta.id);
    el.addEventListener("play", aoComecar);
    el.addEventListener("pause", aoPausar);
    el.addEventListener("ended", aoPausar);
    el.addEventListener("error", aoFalhar);
    aoTocar(meta.id);
    void el.play().catch((e) => {
      if (e instanceof DOMException && e.name === "NotSupportedError") aoFalhar();
    });
    return {
      destroy() {
        desfazer();
        el.removeEventListener("play", aoComecar);
        el.removeEventListener("pause", aoPausar);
        el.removeEventListener("ended", aoPausar);
        el.removeEventListener("error", aoFalhar);
      },
    };
  }

  // Outra gravação passou a tocar (ou a aba saiu de cena): esta para.
  $effect(() => {
    if (tocandoId !== meta.id && audio && !audio.paused) audio.pause();
  });

  onDestroy(() => {
    destruido = true;
    confirmacao.cancelar();
    if (url) URL.revokeObjectURL(url);
  });
</script>

<li class="gravacao-item" data-id={meta.id}>
  <div class="topo">
    {#if editando}
      <form
        class="renomear"
        onsubmit={(e) => {
          e.preventDefault();
          void salvarNome();
        }}
      >
        <label>
          <span class="meta">{t("gravador.nome_campo")} ({t("gravador.nome_limite", { n: TITULO_MAX })})</span>
          <input class="campo-texto" use:focar type="text" readonly={salvandoNome} placeholder={nomePadrao} value={rascunho} oninput={aoDigitar} onkeydown={(e) => e.key === "Escape" && void cancelarRenomear()} />
        </label>
        <div class="botoes-nome">
          <button type="submit" class="botao primario">{t("gravador.salvar_nome")}</button>
          <button type="button" class="botao" disabled={salvandoNome} onclick={cancelarRenomear}>{t("gravador.cancelar")}</button>
        </div>
      </form>
    {:else}
      <div class="linha-nome linha-entre">
        <strong class="nome">{nome}</strong>
        <button
          class="estrela"
          aria-pressed={meta.favorita === true}
          aria-label={`${t("gravador.favorita")}: ${nome}`}
          onclick={alternarFavorita}>{meta.favorita ? "★" : "☆"}</button
        >
      </div>
    {/if}
    {#if marca}<span class="marca">{t(marca === "nova" ? "gravador.marca_nova" : "gravador.marca_tocando")}</span>{/if}
    <span class="info meta">{formatarTempo(meta.segundos)} · {formatarTamanho(meta.bytes, i18n.idioma)} · {nomeDoFormato(meta.tipo)}</span>
  </div>
  {#if url}
    <audio bind:this={audio} controls src={url} use:player aria-label={nome}></audio>
  {/if}
  {#if falhou}<p class="meta erro-item" role="alert">{t("gravador.erro_abrir")}</p>{/if}
  {#if falhouEnvio}<p class="meta erro-item" role="alert">{t("gravador.erro_enviar")}</p>{/if}
  {#if contextoCopiado}<p class="meta" role="status">{t("gravador.contexto_copiado")}</p>{/if}
  {#if erroAtualizar}<p class="meta erro-item" role="alert">{t("gravador.erro_atualizar")}</p>{/if}
  {#if resumo}
    <details class="contexto">
      <summary class="meta">{t("gravador.tem_contexto", { resumo })}</summary>
      <ul class="linhas-contexto">
        {#each linhasContexto as l, i (i)}<li>{l.texto}{#if l.nota} ({l.nota}){/if}</li>{/each}
      </ul>
      {#if contexto?.mudouDurante}<p class="meta">{t("ctx.mudou")}</p>{/if}
    </details>
  {/if}
  <div class="acoes">
    {#if !url}
      <button class="botao acao ouvir" onclick={ouvir} disabled={carregando} aria-label={`${t("gravador.ouvir")}: ${nome}`} title={t("gravador.ouvir")}><Icone nome="play" tamanho={24} /></button>
    {/if}
    <button class="botao acao renomear-botao" bind:this={botaoRenomear} disabled={editando} onclick={comecarRenomear} aria-label={`${t("gravador.renomear")}: ${nome}`} title={t("gravador.renomear")}><Icone nome="editar" tamanho={24} /></button>
    {#if sePodeEnviar}
      <button class="botao acao enviar" onclick={pedirEnvio} disabled={enviando} aria-label={`${t("gravador.enviar")}: ${nome}`} title={t("gravador.enviar")}><Icone nome="compartilhar" tamanho={24} /></button>
    {/if}
    <button class="botao acao apagar" class:perigo={confirmacao.pendente} class:confirmando={confirmacao.pendente} onclick={apagar} onfocus={confirmacao.aoFocar} onblur={confirmacao.retomar} aria-label={`${confirmacao.pendente ? t("gravador.apagar_mesmo") : t("gravador.apagar")}: ${nome}`} title={confirmacao.pendente ? t("gravador.apagar_mesmo") : t("gravador.apagar")}>
      <Icone nome={confirmacao.pendente ? "apagar_mesmo" : "apagar"} tamanho={24} />
      {#if confirmacao.pendente}<span>{t("gravador.apagar_mesmo")}</span>{/if}
    </button>
    <span class="so-leitor" role="status">{confirmacao.pendente ? t("gravador.apagar_aviso", { nome }) : ""}</span>
  </div>

  {#if dialogoAberto}
  <dialog bind:this={dialogo} use:modal onclose={() => (dialogoAberto = false)} class="envio-contexto caixa-modal" aria-labelledby={`envio-${meta.id}`}>
    <h2 id={`envio-${meta.id}`}>{t("gravador.contexto_titulo")}</h2>
    <p>{t("gravador.contexto_explica")}</p>
    <pre class="previa">{textoDoEnvio}</pre>
    <div class="botoes">
      <button class="botao primario" onclick={() => enviar(true)}>{t("gravador.enviar_com")}</button>
      <button class="botao" onclick={() => enviar(false)}>{t("gravador.enviar_sem")}</button>
      <button class="botao" onclick={fecharDialogo}>{t("gravador.cancelar")}</button>
    </div>
  </dialog>
  {/if}
</li>

<style>
  .gravacao-item { display: grid; gap: var(--espaco); padding: 0.8rem 0.9rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); list-style: none; }
  .topo { display: grid; gap: 0.15rem; }
  .nome { font-size: 1rem; }
  .marca { justify-self: start; padding: 0.1rem 0.5rem; border: var(--borda-destaque); border-radius: var(--raio); font-size: 0.85rem; font-weight: 700; }
  .info, .erro-item { margin: 0; font-variant-numeric: tabular-nums; }
  audio { width: 100%; }
  /* As ações são só o ícone, todas na mesma linha, repartindo a largura; o nome fica no aria-label e no title. */
  .acoes { display: flex; flex-wrap: wrap; gap: var(--espaco); }
  .acoes .acao { flex: 1 1 0; min-width: var(--toque-minimo); min-height: var(--toque-minimo); display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; }
  /* Confirmando: o ícone vira a lixeira com X, a borda fica vermelha e GANHA o texto "Apagar mesmo?" (não só a cor: quem não distingue cores ou não vê o ícone lê o texto). */
  .acoes .acao.confirmando { flex: 2 1 auto; }
  .estrela { flex: none; min-width: 2.75rem; min-height: var(--toque-minimo); font-size: 1.5rem; line-height: 1; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); color: var(--texto); cursor: pointer; }
  .estrela[aria-pressed="true"] { border: var(--borda-destaque); }
  .renomear { display: grid; gap: var(--espaco); }
  .renomear label { display: grid; gap: var(--espaco-p); }
  .botoes-nome { display: flex; flex-wrap: wrap; gap: var(--espaco); }
  .botoes-nome .botao { flex: 1 1 5.5rem; min-height: var(--toque-minimo); }
  .contexto summary { cursor: pointer; min-height: var(--toque-minimo); display: flex; align-items: center; }
  .linhas-contexto { margin: 0 0 0.25rem; padding-left: 1.25rem; }
  .envio-contexto h2 { margin: 0 0 0.5rem; font-size: 1.1rem; }
  .previa { margin: 0.5rem 0 0.8rem; padding: 0.6rem 0.7rem; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; font-size: 0.95rem; border: var(--borda-padrao); border-radius: 0.5rem; }
  .botoes { display: grid; gap: var(--espaco); }
  .botoes .botao { min-height: var(--toque-minimo); }
  .perigo { border-width: 0.125rem; border-color: var(--perigo); font-weight: 700; }
</style>
