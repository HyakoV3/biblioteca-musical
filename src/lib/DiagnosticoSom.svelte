<script lang="ts">
  import { onDestroy } from "svelte";
  import Aviso from "./Aviso.svelte";
  import BotaoInfo from "./BotaoInfo.svelte";
  import { arquivoDeDiagnostico, montarRelatorio, type Relatorio } from "./diagnosticoRelatorio";
  import { apagarDiagnosticos, acrescentarRelatorio, lerDiagnosticos, salvarDiagnosticos } from "./diagnosticoRelatorioGuardado";
  import { depsDoApp } from "./diagnosticoSomDeps";
  import { rodarDiagnostico, type Controle, type Passo } from "./diagnosticoSomTeste";
  import type { Ouviu } from "./diagnosticoSom";
  import { resultadoEmMarkdown } from "./diagnosticoMarkdown";
import { nomeDoVeredito } from "./diagnosticoSomTextos";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { baixarArquivo, compartilharGravacao, podeCompartilhar } from "./compartilhar";
  import { escutaDoMicrofone } from "./escutaDoMicrofone.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { metronomo } from "./metronomo.svelte";
  import { est } from "./reproducaoEstado.svelte";

  // O conteúdo do cartão "Diagnóstico de som" (Ajustes): explica, roda o teste (só quando a pessoa toca), mostra o resultado em palavras e deixa compartilhar o arquivo .json ou copiar. O teste em si
  // está em `diagnosticoSomTeste.ts` e a conta em `diagnosticoSom.ts`; aqui só a tela. O áudio que o teste grava (a nota da fase 2) fica na memória e é descartado: só números são guardados. Não roda com gravação, hino, metrônomo ou "Qual nota" ativos (não os para sozinho:
  // dois sons ou dois microfones se atrapalhariam) e cancela se o app for para o fundo (a página escondida perde o microfone).
  let { aoMudar }: { aoMudar?: (n: number) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  let relatorios = $state<Relatorio[]>(lerDiagnosticos());
  let rodando = $state(false);
  let passo = $state<Passo | null>(null);
  let perguntando = $state(false);
  let cancelou = false;
  let responder: ((o: Ouviu) => void) | null = null;
  let aviso = $state<{ tipo: "sucesso" | "erro" | "info"; texto: string } | null>(null);
  let apagando = $state(false);
  let verArquivo = $state(false);
  let info = $state(false);

  const ultimo = $derived(relatorios[0] ?? null);
  const markdown = $derived(ultimo ? resultadoEmMarkdown(t, ultimo) : "");
  const bloqueio = $derived<"gravando" | "escuta" | "hino" | "metronomo" | null>(
    emCurso.gravando ? "gravando" : escutaDoMicrofone.ouvindo ? "escuta" : est.estado === "tocando" ? "hino" : metronomo.ligado ? "metronomo" : null,
  );
  $effect(() => aoMudar?.(relatorios.length));

  const aoEsconder = () => {
    if (document.hidden) cancelar();
  };

  /** Mostra "Ouviu o bipe?" e espera a resposta (`cancelar` e a saída da tela a respondem com `null`). */
  const perguntarOuviu = () =>
    new Promise<Ouviu>((resolve) => {
      responder?.(null); // uma pergunta ainda aberta não fica sem resposta
      perguntando = true;
      responder = (o) => {
        perguntando = false;
        responder = null;
        resolve(o);
      };
    });

  const controle = (): Controle => ({
    aoPasso: (p) => (passo = p),
    perguntarOuviu,
    // O teste agora passa de ~10 s com o microfone ligado: se algo que ele não pode dividir (hino tocando, gravação, metrônomo, escuta) começar no meio, cancela.
    cancelado: () => cancelou || bloqueio !== null,
  });

  const avisar = (tipo: "sucesso" | "erro" | "info", texto: string) => (aviso = { tipo, texto });

  /** Guarda o relatório de um teste que terminou (ou avisa que foi cancelado). */
  function registrar(entrada: Awaited<ReturnType<typeof rodarDiagnostico>>) {
    if (!entrada) return avisar("info", t("diag.cancelado"));
    relatorios = acrescentarRelatorio(relatorios, montarRelatorio(entrada));
    if (!salvarDiagnosticos(relatorios)) avisar("erro", t("diag.erro_guardar"));
  }

  async function rodar() {
    if (rodando || bloqueio) return;
    aviso = null;
    apagando = false;
    cancelou = false;
    rodando = true;
    document.addEventListener("visibilitychange", aoEsconder);
    try {
      registrar(await rodarDiagnostico(depsDoApp(), controle()));
    } finally {
      document.removeEventListener("visibilitychange", aoEsconder);
      rodando = false;
      perguntando = false;
      passo = null;
      responder = null;
    }
  }

  function cancelar() {
    cancelou = true;
    responder?.(null); // a pergunta aberta também se resolve: o teste vê o cancelamento na próxima checagem
  }
  onDestroy(() => {
    cancelou = true;
    responder?.(null);
    document.removeEventListener("visibilitychange", aoEsconder);
  });

  const texto = () => JSON.stringify(arquivoDeDiagnostico(lerDiagnosticos(), { app: `${__APP_VERSAO__}`, exportadoEm: new Date().toISOString() }), null, 2);
  const hoje = () => new Date().toISOString().slice(0, 10);

  async function compartilhar() {
    aviso = null;
    const nome = `bibliotecamusical-diagnostico-${hoje()}.json`;
    const blob = new Blob([texto()], { type: "application/json" });
    const envio = { nome, titulo: t("diag.titulo") };
    try {
      if (!podeCompartilhar()) return baixarArquivo(blob, nome);
      if ((await compartilharGravacao(blob, envio)) === "erro") throw new Error("compartilhar");
    } catch (e) {
      console.warn("diagnóstico: não deu para compartilhar", e);
      avisar("erro", t("diag.erro_compartilhar"));
    }
  }

  async function copiarTexto(conteudo: string, ok: string) {
    aviso = null;
    try {
      await navigator.clipboard.writeText(conteudo);
      avisar("sucesso", ok);
    } catch {
      avisar("erro", t("diag.erro_copiar"));
    }
  }

  function apagar() {
    if (!apagando) return void (apagando = true);
    apagando = false;
    if (apagarDiagnosticos()) {
      relatorios = [];
      verArquivo = false;
      avisar("sucesso", t("diag.apagado"));
    } else avisar("erro", t("diag.erro_apagar"));
  }

</script>

<div class="linha-info">
  <p class="meta curto">{t("diag.curto")}</p>
  <BotaoInfo bind:aberto={info} controla="diag-info" rotulo={t("ajustes.explicacao", { secao: t("diag.titulo") })} />
</div>
{#if info}
  <div id="diag-info">
    <p class="meta">{t("diag.explica")}</p>
    <p class="meta">{t("diag.aviso_mic")}</p>
  </div>
{/if}

{#if bloqueio && !rodando}<Aviso tipo="info">{t(`diag.bloqueado.${bloqueio}`)}</Aviso>{/if}
{#if aviso}<Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>{/if}

{#if rodando}
  <div class="andamento" role="status" aria-live="polite">
    <p class="passo">{passo ? t(`diag.passo.${passo}`) : ""}</p>
    {#if perguntando}
      <p class="pergunta" id="diag-pergunta">{t("diag.pergunta")}</p>
      <div class="resposta" role="group" aria-labelledby="diag-pergunta">
        <button class="botao primario" onclick={() => responder?.("sim")}>{t("diag.sim")}</button>
        <button class="botao" onclick={() => responder?.("nao")}>{t("diag.nao")}</button>
      </div>
    {/if}
    <button class="botao largo" onclick={cancelar}>{t("diag.cancelar")}</button>
  </div>
{:else}
  <button id="diag-rodar" class="botao primario largo" disabled={bloqueio !== null} onclick={rodar}>{ultimo ? t("diag.de_novo") : t("diag.rodar")}</button>
{/if}

{#if ultimo && !rodando}
  <div class="resultado" id="diag-resultado" data-veredito={ultimo.veredito}>
    <!-- O veredito segue sendo um título real para o leitor de tela (navegação por títulos), fora da vista: o texto visível dele é o `###` da caixa. -->
    <h3 class="so-leitor">{nomeDoVeredito(t, ultimo.veredito)}</h3>
    <!-- O resultado em Markdown numa caixa de código, com o botão de copiar dentro dela (copia ESTE texto; o arquivo .json fica em "Ver o conteúdo do arquivo" e em Compartilhar). -->
    <div class="caixa">
      <button class="botao copiar" onclick={() => copiarTexto(markdown, t("diag.copiado"))}>{t("diag.copiar_resultado")}</button>
      <!-- Rola por dentro (altura limitada): precisa de foco por teclado para quem não usa toque ou mouse. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre class="md" id="diag-markdown" role="region" tabindex="0" aria-label={t("diag.resultado_aria")}>{markdown}</pre>
    </div>
    <p class="meta">{t("diag.privacidade")} {t("diag.privacidade_memoria")}</p>
    <button class="botao primario largo" onclick={compartilhar}>{t("diag.compartilhar")}</button>
    <details class="arquivo" bind:open={verArquivo}>
      <summary>{t("diag.ver")}</summary>
      {#if verArquivo}
        <pre>{texto()}</pre>
        <button class="botao largo" onclick={() => copiarTexto(texto(), t("diag.copiado"))}>{t("diag.copiar_arquivo")}</button>
      {/if}
    </details>
    <button class="botao" class:perigo={apagando} onclick={apagar}>{apagando ? t("diag.apagar_confirma") : t("diag.apagar")}</button>
  </div>
{/if}

<style>
  .meta { margin: 0.4rem 0; }
  .linha-info { display: flex; align-items: center; justify-content: space-between; gap: var(--espaco); }
  .curto { margin: 0.4rem 0; }
  /* Os botões de rodar e cancelar ocupam a largura toda do cartão. */
  .largo { width: 100%; }
  .andamento { display: flex; flex-direction: column; gap: var(--espaco); margin: 0.5rem 0; }
  .passo { margin: 0; font-weight: 600; }
  .pergunta { margin: 0; font-weight: 700; }
  .resposta { display: flex; gap: var(--espaco); flex-wrap: wrap; }
  .resposta .botao { flex: 1; }
  .resultado { margin-top: var(--espaco-g); display: flex; flex-direction: column; gap: var(--espaco); }
  /* A caixa de código com o resultado em Markdown e o botão de copiar no topo, dentro dela. A altura é limitada (rola por dentro) e o texto quebra, como o arquivo .json. */
  .caixa { display: flex; flex-direction: column; gap: 0.4rem; padding: 0.5rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); }
  .copiar { align-self: flex-end; }
  .md { margin: 0; max-height: 16rem; overflow: auto; overscroll-behavior: contain; font-size: 0.8rem; white-space: pre-wrap; overflow-wrap: anywhere; }
  .arquivo summary { cursor: pointer; min-height: var(--toque-minimo); display: flex; align-items: center; color: var(--suave); }
  .arquivo pre { margin: 0; max-height: 14rem; overflow: auto; overscroll-behavior: contain; font-size: 0.75rem; white-space: pre-wrap; overflow-wrap: anywhere; padding: 0.5rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); }
</style>
