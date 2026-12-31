<script lang="ts">
  import Cartao from "./Cartao.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import { avisoGuardada } from "./avisoGuardada.svelte";
  import Interruptor from "./Interruptor.svelte";
  import SilencioOpcao from "./SilencioOpcao.svelte";
  import { i18n } from "./i18n/index.svelte";
  import LiberarEspaco from "./LiberarEspaco.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { gravacaoTocando } from "./gravacaoTocando.svelte";
  import { gravacoes, type MetaGravacao } from "./gravacoes";

  // O cartão "Gravação" de Ajustes: liga ou desliga o aviso "Gravação guardada" da tela do hino e guarda o "Liberar espaço" (I-39), que apaga as gravações mais antigas. `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes).
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0]) => i18n.t(c);
  let aberto = $state(false);
  let todas = $state.raw<readonly MetaGravacao[]>([]);
  let liberando = $state(false);
  let erroLeitura = $state(false); // a leitura falhou: o aviso fica no cartão
  let erroApagar = $state(false); // apagar falhou: o aviso vai DENTRO do diálogo (o modal cobre o cartão)
  let abrindo = false; // ignora o segundo toque enquanto a leitura corre
  let botao = $state<HTMLButtonElement | null>(null);

  async function abrirLiberar() {
    if (abrindo) return;
    abrindo = true;
    erroLeitura = erroApagar = false;
    try {
      todas = await gravacoes.listarTodas(); // lê só os metadados, na hora de abrir
      liberando = true;
    } catch (e) {
      console.warn("ajustes: não foi possível ler as gravações", e);
      erroLeitura = true;
    } finally {
      abrindo = false;
    }
  }
  async function apagar(ids: string[]): Promise<boolean> {
    if (ids.length === 0) return true;
    try {
      await gravacoes.apagarVarias(ids);
      gravacaoTocando.pararSeFor(ids);
      return true;
    } catch (e) {
      console.warn("ajustes: não foi possível apagar várias", e);
      erroApagar = true;
      return false;
    }
  }
</script>

<Cartao name="ajustes" id="cartao-gravacao" titulo={t("ajustes.gravacao")} resumo={avisoGuardada.ligado ? t("ajustes.aviso_guardada_ligado") : t("ajustes.aviso_guardada_desligado")} bind:aberto aoAlternar={aoAlternar}>
  <label class="selecionar">
    <span>{t("ajustes.aviso_guardada")}</span>
    <Interruptor ligado={avisoGuardada.ligado} aoMudar={(v) => avisoGuardada.definir(v)} />
  </label>
  <LinhaComInfo curto={t("ajustes.aviso_guardada_ajuda_curto")} completo={t("ajustes.aviso_guardada_ajuda")} id="aviso-guardada-ajuda" />
  <SilencioOpcao ocupado={emCurso.gravando} />
  <button class="botao liberar" id="liberar-espaco" bind:this={botao} onclick={abrirLiberar}>{t("gravador.liberar")}</button>
  <LinhaComInfo curto={t("ajustes.liberar_ajuda_curto")} completo={t("ajustes.liberar_ajuda")} id="liberar-ajuda" />
  {#if erroLeitura}<p class="meta" id="liberar-erro" role="alert">{t("ajustes.liberar_erro_leitura")}</p>{/if}
</Cartao>
{#if liberando}
  <LiberarEspaco {todas} agora={Date.now()} aoApagar={apagar} erro={erroApagar} aoFechar={() => ((liberando = false), (erroApagar = false))} aoConcluir={() => botao?.focus()} />
{/if}

<style>
  .selecionar { display: flex; align-items: center; justify-content: space-between; gap: var(--espaco); min-height: 2.75rem; cursor: pointer; }
  /* Ocupa a largura toda da linha, com o alvo de toque mínimo. */
  .liberar { width: 100%; min-height: var(--toque-minimo); margin-top: 0.5rem; }
</style>
