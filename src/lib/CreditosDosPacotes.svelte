<script lang="ts">
  // Em Ajustes > Créditos e licenças: os pacotes extras de hinos instalados, com a licença do pacote e, obra por obra, a atribuição (vêm do próprio
  // pacote: `hinario.licenca` e `hino.creditos`), sem precisar editar o app a cada obra. Cada obra é um cartão recolhido, e só um fica aberto por vez (grupo `name` próprio).
  import Cartao from "./Cartao.svelte";
  import { camposDaObra } from "./creditosDaObra";
  import AvisoDeRisco from "./AvisoDeRisco.svelte";
  import CreditosDoHino from "./CreditosDoHino.svelte";
  import { tituloComNumero } from "./numeroNaTela";
  import { extrasInstalados } from "./hinario/extras-instalados.svelte";
  import { i18n } from "./i18n/index.svelte";

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const pacotes = $derived(extrasInstalados.lista.flatMap((e) => (e.pacote ? [{ id: e.id, h: e.pacote.hinario }] : [])));
</script>

{#if pacotes.length > 0}
  <h3>{t("creditos.extras_titulo")}</h3>
  <p>{t("creditos.extras_intro")}</p>
  <ul class="pacotes">
    {#each pacotes as p (p.id)}
      <li>
        <strong>{p.h.hinario.nome}</strong>
        <span class="meta">{t("creditos.licenca", { licenca: p.h.hinario.licenca ?? t("creditos.extras_sem_licenca") })}</span>
        {#each p.h.hinos as hino (hino.numero)}
          <Cartao titulo={tituloComNumero(hino.numero, hino.titulo)} name="creditos-obras">
            {#if camposDaObra(hino.creditos).length > 0}<CreditosDoHino {hino} compacto semAviso />{:else}<p class="meta">{t("creditos.extras_sem_creditos")}</p>{/if}
            <AvisoDeRisco {hino} />
          </Cartao>
        {/each}
      </li>
    {/each}
  </ul>
{/if}

<style>
  h3 { margin: 1.1rem 0 0.3rem; font-size: 0.95rem; }
  .pacotes { padding-left: 0; list-style: none; margin: 0; }
  .pacotes li { display: grid; gap: 0.15rem; padding: 0.7rem 0; border-top: 0.0625rem solid var(--borda-controle); }
  .pacotes :global(.cartao) { margin-top: 0.4rem; }
  p { margin: 0.3rem 0 0.6rem; }
</style>
