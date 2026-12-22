<script lang="ts">
  import Cartao from "./Cartao.svelte";
  import CreditosDosPacotes from "./CreditosDosPacotes.svelte";
  import { i18n } from "./i18n/index.svelte";
  import type { Chave } from "./i18n/pt";
  import { CREDITOS, dominioPublico, semLicenca, textoDaLicenca } from "./licencas";

  // Os cartões "Sobre o app" e "Créditos" de Ajustes. Os dois ficam fechados: o texto do Sobre é longo e os créditos são informação de licença, que quase ninguém precisa ler
  // no dia a dia. `aoAlternar` avisa quando a PESSOA abre ou fecha um deles (o acordeão de Ajustes).
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  let sobreAberto = $state(false);
  let creditosAberto = $state(false);
</script>

<section>
  <Cartao name="ajustes" id="cartao-sobre" titulo={t("ajustes.sobre")} bind:aberto={sobreAberto} {aoAlternar}>
    <div class="sobre">
      <!-- O aviso de app não oficial também mora aqui, fixo: o destaque do topo some depois do "Concordo", mas quem abre o Sobre sempre o encontra. -->
      <p id="aviso-sobre"><strong>{t("sobre.aviso_titulo")}.</strong> {t("sobre.aviso")}</p>
      <p>{t("sobre.intro")}</p>

      <h3>{t("sobre.fazer_titulo")}</h3>
      <ul>
        <li>{t("sobre.fazer_1")}</li>
        <li>{t("sobre.fazer_2")}</li>
        <li>{t("sobre.fazer_3")}</li>
        <li>{t("sobre.fazer_4")}</li>
        <li>{t("sobre.fazer_5")}</li>
        <li>{t("sobre.fazer_6")}</li>
        <li>{t("sobre.fazer_7")}</li>
      </ul>

      <h3>{t("sobre.como_titulo")}</h3>
      <p>{t("sobre.como")}</p>

      <h3>{t("sobre.privacidade_titulo")}</h3>
      <p>{t("sobre.privacidade")}</p>
      <p class="meta url">{t("sobre.site")}</p>

      <h3>{t("sobre.codigo_titulo")}</h3>
      <p>{t("sobre.codigo")}</p>
    </div>
  </Cartao>
</section>

<section>
  <Cartao name="ajustes" id="cartao-creditos" titulo={t("ajustes.creditos")} bind:aberto={creditosAberto} {aoAlternar}>
    <div class="sobre">
      <p>{t("creditos.intro")}</p>
      <ul class="creditos">
        {#each CREDITOS as c (c.id)}
          <li>
            <strong>{c.nome}</strong>
            <span class="meta">{t("creditos.por", { autor: c.autoria })}</span>
            <span>{t(`creditos.uso.${c.id}` as Chave)}</span>
            <span class="meta">{t("creditos.licenca", { licenca: semLicenca(c) ? t("creditos.reservado") : dominioPublico(c) ? t("creditos.dominio") : c.licenca })}</span>
            {#if c.url}<span class="meta url">{c.url}</span>{/if}
            {#each c.paginas ?? [] as pg}<span class="meta url">{pg}</span>{/each}
            <details class="licenca">
              <summary>{t(semLicenca(c) || dominioPublico(c) ? "creditos.ver_direitos" : "creditos.ver")}</summary>
              {#each c.textos as tx}
                <pre>{textoDaLicenca(tx)}</pre>
              {/each}
            </details>
          </li>
        {/each}
      </ul>
      <CreditosDosPacotes />
    </div>
  </Cartao>
</section>

<style>
  section { margin-bottom: 0.9rem; }
  .sobre p, .sobre li { line-height: 1.5; }
  .sobre h3 { margin: 1.1rem 0 0.3rem; font-size: 0.95rem; }
  .sobre ul { margin: 0; padding-left: 1.2rem; }
  .sobre ul.creditos { padding-left: 0; list-style: none; }
  .creditos li { display: grid; gap: 0.15rem; padding: 0.7rem 0; border-top: 0.0625rem solid var(--borda-controle); }
  .creditos li:first-child { border-top: 0; }
  .sobre .url, .creditos .url { overflow-wrap: anywhere; }
  .licenca summary {
    display: flex; justify-content: space-between; align-items: center; gap: var(--espaco); cursor: pointer; list-style: none;
    min-height: var(--toque-minimo); padding: 0; font-weight: 500; color: var(--acento);
  }
  .licenca summary::-webkit-details-marker { display: none; }
  .licenca pre { margin: 0.4rem 0 0.8rem; font: 0.78rem/1.45 ui-monospace, monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
