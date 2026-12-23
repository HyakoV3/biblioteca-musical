<script lang="ts">
  import Aviso from "./Aviso.svelte";
  import Cartao from "./Cartao.svelte";
  import { biblioteca } from "./biblioteca.svelte";
  import { traduzirErro } from "./erros";
  import { linhasDoEstado, textoDoEstado, type DadosDoEstado } from "./estadoDoApp";
  import { pacotesExtras } from "./hinario/extras.svelte";
  import { versoesDosExtras } from "./hinario/extras-versao.svelte";
  import { MANIFESTO_HINARIO } from "./hinario/manifesto";
  import { i18n } from "./i18n/index.svelte";
  import { partituras } from "./partituras/partituras.svelte";
  import { versoes } from "./partituras/versoes.svelte";
  import { qualidadeSom, ressincronizar } from "./qualidadeSom.svelte";
  import { sons } from "./sons/pacotes.svelte";

  // O cartão "Versão e estado" de Ajustes (I-27): a versão e o commit do APK reunidos com o que o cartão Conteúdo mostra (hinário e partituras instalados), mais um botão
  // "Copiar" para colar num relato de problema. Fica fechado, como Sobre e Créditos; o resumo ao lado do título mantém a `Versão (commit)` sempre à vista.
  // `aoAlternar` avisa quando a PESSOA abre ou fecha (o acordeão de Ajustes).
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const versaoECommit = `${__APP_VERSAO__} (${__APP_COMMIT__})`;

  ressincronizar();
  let aberto = $state(false);
  let aviso = $state<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  const tonsInstalados = () =>
    partituras.tons
      .filter((l) => l.instalado)
      .map((l) => ({ nome: t(`partituras.tom.${l.tom}`), partituras: l.numeros.length, versao: versoes.de(l.tom) ?? null, desatualizado: l.desatualizada }));
  const hinarioInstalado = (): DadosDoEstado["hinario"] => {
    const pacote = biblioteca.pacote;
    if (pacote === null || pacote.exemplo) return null;
    return { id: pacote.hinario.hinario.id, nome: pacote.hinario.hinario.nome, hinos: pacote.hinario.hinos.length };
  };

  const extrasInstalados = (): DadosDoEstado["extras"] =>
    pacotesExtras.lista.filter((p) => p.instalado).map((p) => ({ id: p.id, hinos: p.hinos ?? 0, faixa: p.faixa, versao: versoesDosExtras.de(p.id)?.h ?? null, desatualizado: p.desatualizado }));

  const dados = $derived<DadosDoEstado>({
    versao: __APP_VERSAO__,
    commit: __APP_COMMIT__,
    hinario: hinarioInstalado(),
    hinarioDoApk: MANIFESTO_HINARIO.pacote?.sha256 ?? null,
    tons: tonsInstalados(),
    embutidas: biblioteca.pacote?.exemplo === true,
    extras: extrasInstalados(),
    sons: { instalados: sons.pacotes.filter((p) => sons.pacoteInstalado(p)).length, total: sons.pacotes.length },
    nivel: qualidadeSom.nivel,
    idioma: i18n.idioma,
    erro: biblioteca.erro ? traduzirErro(biblioteca.erro, t) : null,
  });
  const linhas = $derived(linhasDoEstado({ t, plural: (base, n) => i18n.tn(base, n) }, dados));

  // O `writeText` é chamado direto no clique (sem microtask no meio): o WebKit só deixa escrever na área de transferência dentro do gesto da pessoa.
  async function copiar() {
    aviso = null;
    const copiado = { tipo: "sucesso" as const, texto: t("estado.copiado") };
    const falhou = { tipo: "erro" as const, texto: t("estado.erro_copiar") };
    try {
      await navigator.clipboard.writeText(textoDoEstado(t, linhas));
      aviso = copiado;
    } catch {
      aviso = falhou;
    }
  }
</script>

<section>
  <Cartao name="ajustes" id="estado" titulo={t("estado.cartao")} resumo={t("ajustes.versao", { v: versaoECommit })} bind:aberto {aoAlternar}>
    <dl class="estado">
      {#each linhas as l (l.rotulo)}
        <div>
          <dt class="meta">{l.rotulo}</dt>
          <dd>{l.valor}</dd>
        </div>
      {/each}
    </dl>
    <button class="botao largo" onclick={copiar}>{t("estado.copiar")}</button>
    {#if aviso}<Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>{/if}
  </Cartao>
</section>

<style>
  section { margin-bottom: 0.9rem; }
  .estado { margin: 0 0 0.8rem; display: grid; gap: 0.5rem; }
  .estado div { display: grid; gap: 0.1rem; }
  .estado dt, .estado dd { margin: 0; }
  /* O botão ocupa a largura toda do cartão. */
  .largo { width: 100%; }
  .estado dd { line-height: 1.4; overflow-wrap: anywhere; }
</style>
