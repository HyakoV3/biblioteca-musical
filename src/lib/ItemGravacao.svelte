<script lang="ts">
  import { onDestroy, tick, untrack } from "svelte";
  import Busca from "./Busca.svelte";
  import { gravacaoTocando } from "./gravacaoTocando.svelte";
  import { Confirmacao } from "./confirmacao.svelte";
  import { compartilharGravacao, contextoFoiCopiado, nomeDoArquivo, podeCompartilhar, tipoSemCodec } from "./compartilhar";
  import Icone from "./Icone.svelte";
  import { contextoValido, linhaDoFiltro, linhasDoContexto, resumoDoContexto, textoDoEnvio as montarTextoDoEnvio } from "./contexto";
  import { formatarTamanho, formatarTempo, nomeDoFormato } from "./gravador";
  import { gravacoes, type MetaGravacao, type Mudancas } from "./gravacoes";
  import { i18n } from "./i18n/index.svelte";
  import { TITULO_MAX, cortarGrafemas } from "./metaGravacao";
  import { notacao } from "./notacao.svelte";
  import { nomeDaGravacao } from "./organizar";

  // Uma gravação da lista: nome (data e hora), duração, tamanho e formato, "Ouvir/Pausar", "Enviar" (folha de compartilhamento do sistema) e "Apagar". O som sai do player global
  // (`gravacaoTocando`, I-40), que o miniplayer também mostra; o item só tem o botão e, quando é a que toca, a barra de tempo. O arquivo é lido do armazenamento só ao tocar em "Ouvir" (a lista carrega
  // só os metadados). Apagar pede confirmação: o primeiro toque muda o botão para "Apagar mesmo?" e o segundo apaga; sem o segundo toque em 4 s o botão volta. `aoApagar` pede para tirá-la.
  let {
    meta,
    aoApagar,
    aoAtualizar,
    marca, selecionando = false, selecionada = false, aoSelecionar,
  }: {
    meta: MetaGravacao;
    aoApagar: (id: string) => void;
    /** Muda o nome ou a estrela (a lista grava e atualiza); devolve se deu certo. */
    aoAtualizar: (id: string, mudancas: Mudancas) => Promise<boolean>;
    marca?: "nova" | "tocando";
    selecionando?: boolean; selecionada?: boolean; aoSelecionar?: (id: string) => void; // o modo "Selecionar" (I-39): a caixa no lugar das ações
  } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  const confirmacao = new Confirmacao();
  let destruido = false;
  /** Esta é a gravação do player (tocando, pausada ou carregando). */
  const ativa = $derived(gravacaoTocando.atual?.id === meta.id);
  const tocando = $derived(ativa && gravacaoTocando.estado === "tocando");
  const carregando = $derived(ativa && gravacaoTocando.estado === "carregando");
  const falhou = $derived(gravacaoTocando.erroId === meta.id);

  const tr = (c: string, p?: Record<string, string | number>) => t(c as Parameters<typeof i18n.t>[0], p);
  /** O nome mostrado: o da pessoa, ou o padrão (com o hino ou o metrônomo e a data), derivado na hora. */
  const nome = $derived(nomeDaGravacao(meta, { t: tr, idioma: i18n.idioma }));
  const nomePadrao = $derived(nomeDaGravacao({ ...meta, titulo: undefined }, { t: tr, idioma: i18n.idioma }));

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
    const mudanca = { favorita: meta.favorita !== true };
    try {
      const ok = await aoAtualizar(meta.id, mudanca);
      if (!ok && !destruido) erroAtualizar = true;
    } finally {
      salvandoEstrela = false;
    }
  }

  /** O mesmo botão toca, pausa e continua (o rótulo muda); o foco fica nele. */
  function ouvir() {
    if (!carregando) void gravacaoTocando.alternarOuTocar(meta);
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
    const envio = { nome: nomeDoArquivo(meta.criadaEm, meta.tipo), titulo: t("gravador.enviar_titulo"), texto: comContexto ? textoDoEnvio : undefined };
    try {
      const blob = await gravacoes.blob(meta.id);
      if (!blob) throw new Error("sem arquivo");
      const r = await compartilharGravacao(blob, envio);
      if (!destruido) [falhouEnvio, contextoCopiado] = [r === "erro", r === "ok" && comContexto && contextoFoiCopiado()];
    } catch (e) {
      console.warn("gravador: não foi possível enviar a gravação", e);
      falhouEnvio ||= !destruido;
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

  // Entrar no modo "Selecionar" deixa para trás a edição do nome e a confirmação de apagar (um salvamento em andamento termina).
  $effect(() => {
    if (selecionando && !untrack(() => salvandoNome)) [editando, erroAtualizar] = [false, false];
    if (selecionando) untrack(() => confirmacao.cancelar());
  });

  onDestroy(() => {
    destruido = true;
    confirmacao.cancelar();
  });
</script>

<li class="gravacao-item" data-id={meta.id}>
  <div class="topo">
    {#if selecionando}
      <label class="selecao"><input type="checkbox" checked={selecionada} onchange={() => aoSelecionar?.(meta.id)} aria-label={`${t("gravador.selecao_marcar")}: ${nome}`} /><strong class="nome">{meta.favorita ? "★ " : ""}{nome}</strong></label>
    {:else if editando}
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
  {#if ativa}
    <div class="posicao">
      <Busca
        decorrido={gravacaoTocando.decorrido}
        duracao={gravacaoTocando.duracao}
        habilitado={gravacaoTocando.estado !== "carregando" && gravacaoTocando.duracao > 0}
        aoBuscar={(s) => gravacaoTocando.irPara(s)}
        rotulo={t("gravador.posicao", { nome })}
      />
      <span class="meta tempo">{formatarTempo(gravacaoTocando.decorrido)} / {formatarTempo(gravacaoTocando.duracao)}</span>
    </div>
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
  <div class="acoes" hidden={selecionando}>
    <button class="botao acao ouvir" onclick={ouvir} disabled={carregando} aria-label={`${t(tocando ? "audio.pausar" : "gravador.ouvir")}: ${nome}`} title={t(tocando ? "audio.pausar" : "gravador.ouvir")}><Icone nome={tocando ? "pause" : "play"} tamanho={24} /></button>
    <button class="botao acao renomear-botao" bind:this={botaoRenomear} disabled={editando} onclick={comecarRenomear} aria-label={`${t("gravador.renomear")}: ${nome}`} title={t("gravador.renomear")}><Icone nome="editar" tamanho={24} /></button>
    {#if sePodeEnviar}
      <button class="botao acao enviar" onclick={pedirEnvio} disabled={enviando} aria-label={`${t("gravador.enviar")}: ${nome}`} title={t("gravador.enviar")}><Icone nome="compartilhar" tamanho={24} /></button>
    {/if}
    <button class="botao acao apagar" class:perigo={confirmacao.pendente} class:confirmando={confirmacao.pendente} onclick={apagar} onfocus={confirmacao.aoFocar} onblur={confirmacao.retomar} aria-label={`${confirmacao.pendente ? t("gravador.apagar_mesmo") : t("gravador.apagar")}: ${nome}`} title={confirmacao.pendente ? t("gravador.apagar_mesmo") : t("gravador.apagar")}>
      <Icone nome={confirmacao.pendente ? "apagar_mesmo" : "apagar"} tamanho={24} />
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
  /* A barra de tempo da gravação que toca (a do miniplayer vem depois de todo o conteúdo: no leitor de tela, a lista toda ficaria no meio do caminho). */
  .posicao { display: grid; gap: 0.25rem; }
  .tempo { font-variant-numeric: tabular-nums; }
  /* As ações são só o ícone, todas na mesma linha, repartindo a largura; o nome fica no aria-label e no title. */
  .acoes { display: flex; flex-wrap: wrap; gap: var(--espaco); }
  .acoes[hidden] { display: none; } /* o modo "Selecionar" troca as ações pela caixa */
  .acoes .acao { flex: 1 1 0; min-width: var(--toque-minimo); min-height: var(--toque-minimo); display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; }
  /* Confirmando: o ícone vira a lixeira com X e a borda fica vermelha. O "Apagar mesmo?" não aparece escrito: fica no rótulo, no título e no aviso para o leitor de tela. */
  .acoes .acao.confirmando { flex: 2 1 auto; }
  .estrela { flex: none; min-width: 2.75rem; min-height: var(--toque-minimo); font-size: 1.5rem; line-height: 1; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); color: var(--texto); cursor: pointer; }
  .estrela[aria-pressed="true"] { border: var(--borda-destaque); }
  .selecao { display: flex; align-items: center; gap: var(--espaco); min-height: var(--toque-minimo); cursor: pointer; }
  .selecao input { width: 1.5rem; height: 1.5rem; flex: none; }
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
