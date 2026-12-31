<script lang="ts">
  import { i18n } from "./i18n/index.svelte";
  import { escolherSilencio, estadoDoSilencio } from "./silencio";

  // A pergunta da primeira gravação (só no Android): quer o celular sem toques nem notificações enquanto grava? Um diálogo modal com o texto completo, porque a pessoa decide uma vez e lê se quiser.
  // "Ativar" guarda a escolha e, sem o acesso a Não Perturbe, abre a tela do Android onde ele é concedido: a gravação NÃO começa (a pessoa volta e toca em Gravar de novo; o Android não deve interromper no meio).
  // Com o acesso já concedido, a gravação começa. "Agora não" guarda a resposta (não pergunta de novo) e a gravação começa. Esc e o fundo valem como "Agora não". Tudo se muda depois em Ajustes → Gravação.
  let { aoResponder }: { aoResponder: (comecarAGravar: boolean) => void } = $props();
  const t = (c: Parameters<typeof i18n.t>[0]) => i18n.t(c);
  let dialogo = $state<HTMLDialogElement | null>(null);
  let respondeu = false;

  const abrir = (el: HTMLDialogElement) => el.showModal();
  function responder(ativar: boolean) {
    if (respondeu) return;
    respondeu = true;
    const abriu = escolherSilencio(ativar); // guarda a escolha (e vale como resposta); ao ativar sem acesso, abre a tela do Android
    // Começa a gravar, menos quando a pessoa foi mandada à tela do Android (aberta e sem acesso ainda): se essa tela não abriu, não há para onde voltar.
    const comecar = !ativar || !abriu || (estadoDoSilencio()?.permitido ?? false);
    dialogo?.close();
    aoResponder(comecar);
  }
</script>

<dialog bind:this={dialogo} use:abrir oncancel={(e) => { e.preventDefault(); responder(false); }} onclick={(e) => { if (e.target === dialogo) responder(false); }} class="pergunta-silencio caixa-modal" aria-labelledby="pergunta-silencio-titulo" aria-describedby="pergunta-silencio-texto">
  <div class="conteudo">
    <h2 id="pergunta-silencio-titulo">{t("gravador.silenciar_pergunta")}</h2>
    <p id="pergunta-silencio-texto">{t("gravador.silenciar_ajuda")}</p>
    <p class="meta">{t("gravador.silenciar_depois")}</p>
    <div class="botoes">
      <!-- svelte-ignore a11y_autofocus -->
      <button class="botao primario" autofocus onclick={() => responder(true)}>{t("gravador.silenciar_ativar")}</button>
      <button class="botao" onclick={() => responder(false)}>{t("gravador.silenciar_agora_nao")}</button>
    </div>
  </div>
</dialog>

<style>
  .pergunta-silencio { padding: 0; } /* o respiro fica no `.conteudo`: um toque nele não é um toque no fundo */
  .conteudo { padding: 1.25rem; }
  .pergunta-silencio h2 { margin: 0 0 0.5rem; font-size: 1.1rem; }
  .pergunta-silencio p { margin: 0 0 0.75rem; }
  .botoes { display: grid; gap: var(--espaco); }
  .botoes .botao { min-height: var(--toque-minimo); }
</style>
