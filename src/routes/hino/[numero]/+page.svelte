<script lang="ts">
  import { page } from "$app/state";
  import { tituloComNumero } from "#lib/numeroNaTela";
  import { nomeDaTonalidade } from "#lib/notacao";
  import { notacao } from "#lib/notacao.svelte";
  import { descreverPartitura } from "#lib/nomeAcessivel";
  import Abas from "#lib/Abas.svelte";
  import Aviso from "#lib/Aviso.svelte";
  import AvisoGravando from "#lib/AvisoGravando.svelte";
  import Barra from "#lib/Barra.svelte";
  import { biblioteca } from "#lib/biblioteca.svelte";
  import Estado from "#lib/Estado.svelte";
  import Icone from "#lib/Icone.svelte";
  import { traduzirErro } from "#lib/erros";
  import { i18n } from "#lib/i18n/index.svelte"; import { tituloDoHino } from "#lib/titulo";
  import AndamentoDoTopo from "#lib/AndamentoDoTopo.svelte";
  import { estrofes } from "#lib/letra";
  import { sincroniaCombina } from "#lib/karaoke";
  import { usarAcesoDaLetra } from "#lib/acesoDaLetra.svelte";
  import { usarVoltar } from "#lib/navegacao";
  import { rolarPeloApp } from "#lib/trocaRapida";
  import GravarComHino from "#lib/GravarComHino.svelte";
  import RetornoDaGravacao from "#lib/RetornoDaGravacao.svelte";
  import { guardarLugar, retomarLugar, type AbaDoHino } from "#lib/lugarDoHino.svelte";
  import Partitura from "#lib/Partitura.svelte";
  import { partituraDeUmHino, temAbaPartitura } from "#lib/partitura"; import { extrasInstalados } from "#lib/hinario/extras-instalados.svelte"; import { escolhaDoTom } from "#lib/partituras/escolha.svelte"; import { tonalidadeNoTom } from "#lib/partituras/tonalidade";
  import { instalar } from "#lib/rolagemManual";
  import Player from "#lib/Player.svelte";
  import PainelDaLetra from "#lib/PainelDaLetra.svelte";
  import TonsDaPartitura from "#lib/TonsDaPartitura.svelte";
  import AvisoDeRisco from "#lib/AvisoDeRisco.svelte";
  import CreditosDoHino from "#lib/CreditosDoHino.svelte";
  import { telaLigada } from "#lib/telaLigada.svelte";
  import { lerKaraoke, salvarKaraoke } from "#lib/preferencias";
  import { reproducao } from "#lib/reproducao.svelte";
  import { ultimoHino } from "#lib/ultimoHino.svelte";
  import { onDestroy, tick, untrack } from "svelte";
  import { criarRetomada } from "#lib/retomadaDoHino";
  import { afterNavigate, beforeNavigate } from "$app/navigation";

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const voltar = usarVoltar();

  type Aba = AbaDoHino;

  const numero = $derived(Number(page.params.numero));
  const hino = $derived(biblioteca.hino(numero));
  const partes = $derived(hino ? estrofes(hino.letra) : []);
  const temAudio = $derived((hino?.vozes.length ?? 0) > 0);
  // Partitura (I-08): a aba existe nos hinos que têm partitura importada e, enquanto nenhum pacote com partituras foi importado,
  // em todos (com um aviso e um botão para Ajustes). Num pacote que tem partituras, não aparece nos hinos que não têm.
  // Um hino de pacote extra tem as partituras do próprio pacote (só no tom Dó); sem elas a aba não aparece (não há o que pedir em Ajustes além de baixar o pacote de novo).
  const doExtra = $derived(extrasInstalados.achar(numero));
  const daPartitura = $derived(partituraDeUmHino(doExtra ? doExtra.partituras : (biblioteca.pacote?.partituras ?? {}), { escolhido: escolhaDoTom.atual, numero, extra: !!doExtra }));
  const temPartitura = $derived(temAbaPartitura(daPartitura.estado));
  // As abas deste hino, na ordem da barra. Com só a Letra não há barra.
  const abas = $derived<Aba[]>([...(temAudio ? (["ouvir"] as const) : []), "letra", ...(temPartitura ? (["partitura"] as const) : [])]);
  const ROTULOS = { ouvir: "hino.aba_ouvir", letra: "hino.aba_letra", partitura: "hino.aba_partitura" } as const;
  // Idioma do conteúdo (título e letra), quando o hinário o declara; a interface pode estar em outra língua.
  const idiomaConteudo = $derived((doExtra ? doExtra.idioma : biblioteca.pacote?.hinario.hinario.idioma) ?? undefined);
  // "Tom de Dó maior" etc., uma vez só: serve ao subtítulo e à alternativa textual da partitura (A11Y-009, que o desenho mostra e o leitor de tela não alcança).
  const textoDoTom = $derived(hino?.tonalidade ? t("hino.tonalidade", { tom: nomeDaTonalidade(hino.tonalidade, { idioma: i18n.idioma, notacao: notacao.atual }) }) : null);
  // Na aba Partitura, a tonalidade é a escrita para o instrumento escolhido (o Si♭ lê "Fá maior" onde o hinário diz "Mi♭ maior").
  const tomEscrito = $derived(hino?.tonalidade ? tonalidadeNoTom(hino.tonalidade, { tom: daPartitura.tom, numero: hino.numero }) : null);
  const descricaoDaPartitura = $derived(descreverPartitura(tomEscrito ? t("hino.tonalidade", { tom: nomeDaTonalidade(tomEscrito, { idioma: i18n.idioma, notacao: notacao.atual }) }) : null, hino?.andamento));
  // Linhas de apoio sob o título: tonalidade e autoria, cada uma na sua linha, quando existirem.
  const subtitulo = $derived.by(() => {
    if (!hino) return undefined;
    const partes = [textoDoTom, hino.autoria ? t("hino.autoria", { nome: hino.autoria }) : null].filter(Boolean);
    return partes.length ? (partes as string[]) : undefined;
  });
  // O hino aberto vira o "último hino" (I-17): a lista de hinos o marca e oferece "Continuar de onde parou". Só se o hino existe no hinário.
  $effect(() => {
    if (hino) ultimoHino.definir(hino.numero);
  });
  const tituloPagina = $derived(hino ? tituloComNumero(hino.numero, hino.titulo) : t("biblioteca.titulo"));

  // --- Karaokê da letra: acende a estrofe da vez, a linha e o trecho (sílaba) que está soando. ---
  // Só existe se o hino traz a sincronia e ela combina com a letra (se a letra foi editada, fica desligado).
  const sincroniaOk = $derived(!!hino && temAudio && sincroniaCombina(hino.letra, hino.sincronia));
  let karaoke = $state(lerKaraoke());
  const karaokeAtivo = $derived(karaoke && sincroniaOk);
  // Karaokê da partitura (I-12, fase B): o hino traz os compassos (o conversor os emite) e há o que tocar. O liga/desliga é o MESMO da letra.
  const compassosOk = $derived(!!hino?.compassos && temAudio);
  const acesoDaLetra = usarAcesoDaLetra({ hino: () => hino, ativo: () => karaokeAtivo, naAba: () => aba === "letra" });
  const aceso = $derived(acesoDaLetra.aceso);

  // Depois de a pessoa rolar por conta própria (roda, toque ou teclas), a rolagem automática espera um pouco: o destaque segue, a tela não. Os ouvintes
  // ficam instalados enquanto a página existe; a letra e a partitura leem o mesmo carimbo (em `rolagemManual.ts`).
  $effect(() => instalar());

  function alternarKaraoke() {
    karaoke = !karaoke;
    salvarKaraoke(karaoke);
  }

  let aba = $state<Aba>("letra");
  // O botão do karaokê só aparece onde o destaque acontece: na aba Letra, em hino que traz a sincronia, e na aba Partitura, em hino que traz os compassos.
  // O andamento só tem o que mexer num hino com som, nas abas que mostram a música andando (Letra e Partitura; na Ouvir ele já está na tela).
  const mostrarAndamento = $derived(temAudio && (aba === "letra" || (aba === "partitura" && temPartitura)));
  const mostrarKaraoke = $derived((sincroniaOk && aba === "letra") || (compassosOk && temPartitura && aba === "partitura"));
  // A rolagem de cada aba (UX-005): os painéis ficam todos montados, então a página é uma só e a rolagem é dela; trocar de aba a guarda e, depois de o
  // painel novo aparecer, restaura a da aba que entra (o mesmo esquema da tela inicial).
  let rolagemDasAbas: Partial<Record<Aba, number>> = {};
  async function trocarAba(id: string) {
    const nova = id as Aba;
    if (nova === aba) return;
    rolagemDasAbas[aba] = window.scrollY;
    retomada.largarPartitura(); // a pessoa mudou de aba: a rolagem lembrada da Partitura já não vale
    aba = nova;
    await tick();
    // Instantâneo: o `scroll-behavior: smooth` global faria a página correr do topo até o ponto, em vez de já estar nele.
    rolarPeloApp(rolagemDasAbas[nova] ?? 0);
  }
  // Ao abrir um hino: Ouvir primeiro (se houver notas para tocar); sem notas, só existe a Letra.
  // Vindo do botão de troca rápida no Gravador (I-49), reabre na aba e na rolagem em que a pessoa deixou o hino (só uma aba que o hino tem).
  $effect(() => {
    const retomado = hino ? untrack(() => retomarLugar(hino.numero, abas)) : null;
    aba = retomado?.aba ?? (hino && hino.vozes.length > 0 ? "ouvir" : "letra");
    rolagemDasAbas = retomado?.rolagem ?? {}; // outro hino: as rolagens guardadas eram do anterior
    retomada.armar(!!retomado, retomado?.aba === "partitura");
    if (retomado) void tick().then(rolarParaALembrada);
  });
  const rolarParaALembrada = () => rolarPeloApp(rolagemDasAbas[aba] ?? 0);
  const retomada = criarRetomada(rolarParaALembrada);
  onDestroy(retomada.cancelar);
  // Ao sair do hino (ao Gravador ou a qualquer lugar), lembra a aba e a rolagem. O SvelteKit rola ao topo ao terminar a navegação; por isso a retomada rola de novo depois dela.
  beforeNavigate(() => {
    retomada.cancelar(); // uma rolagem tardia cairia na página seguinte
    if (hino) guardarLugar({ numero: hino.numero, aba, rolagem: { ...rolagemDasAbas, [aba]: window.scrollY } });
  });
  afterNavigate(retomada.aoNavegar);

  // Avisa o miniplayer quando o painel Ouvir deste hino está na tela (ele some para não duplicar controles).
  $effect(() => {
    reproducao.painelNumero = aba === "ouvir" && temAudio && hino ? hino.numero : null;
    return () => {
      reproducao.painelNumero = null;
    };
  });

</script>

<!-- O título do documento é o que leitores de tela anunciam a cada troca de tela. -->
<svelte:head><title>{tituloPagina} · Biblioteca Musical</title></svelte:head>

<!-- Karaokê: botão só de ícone no cabeçalho (marca-texto vazado = desligado, cheio = ligado, e o ligado leva borda dourada,
     então o estado não depende só da cor; o microfone fica para o gravador e o afinador). O nome e a explicação vão no rótulo de acessibilidade e na dica; `aria-pressed` diz o estado ao leitor de tela. -->
{#snippet botaoKaraoke()}
  <button
    class="botao botao-icone chave-karaoke"
    aria-pressed={karaoke}
    aria-label={t("hino.karaoke")}
    title={`${t("hino.karaoke")}: ${karaoke ? t("hino.karaoke_ligado") : t("hino.karaoke_desligado")}. ${t("hino.karaoke_ajuda")}`}
    onclick={alternarKaraoke}
  >
    <Icone nome={karaoke ? "karaoke_ligado" : "karaoke"} tamanho={26} />
  </button>
{/snippet}

<!-- Manter a tela ligada: o olho (vazado = desligado, cheio = ligado, com borda dourada). Vale para o hino que toca, em qualquer aba; ao pausar, parar ou terminar a tela volta ao tempo do sistema. -->
{#snippet botaoTela()}
  <button
    class="botao botao-icone chave-tela"
    id="manter-tela"
    aria-pressed={telaLigada.manter}
    aria-label={t("hino.tela")}
    title={`${t("hino.tela")}: ${telaLigada.manter ? t("hino.tela_ligada") : t("hino.tela_desligada")}. ${t("hino.tela_ajuda")}`}
    onclick={() => telaLigada.alternar()}
  >
    <Icone nome={telaLigada.manter ? "tela_ligada" : "tela"} tamanho={26} />
  </button>
{/snippet}

<!-- O topo das abas Letra e Partitura: o andamento (o mesmo controle da aba Ouvir) e o karaokê. -->
{#snippet acoesDoTopo()}
  <span class="acoes-do-topo">
    {#if mostrarAndamento && hino}{#key hino.numero}<AndamentoDoTopo {hino} />{/key}{/if}
    {#if mostrarKaraoke}{@render botaoKaraoke()}{/if}
    {#if temAudio}{@render botaoTela()}{/if}
  </span>
{/snippet}

{#if biblioteca.erro}
  <Barra titulo={t("biblioteca.titulo")} {voltar} rotuloVoltar={t("nav.voltar")} />
  <main class="coluna conteudo"><Aviso tipo="erro">{t("erro.carregar", { erro: traduzirErro(biblioteca.erro, t) })}</Aviso></main>
{:else if !biblioteca.pacote}
  <Barra titulo={t("biblioteca.titulo")} {voltar} rotuloVoltar={t("nav.voltar")} />
  <main class="coluna conteudo"><Estado tipo="carregando" texto={t("carregando")} /></main>
{:else if !hino}
  <Barra titulo={t("biblioteca.titulo")} {voltar} rotuloVoltar={t("nav.voltar")} />
  <main class="coluna conteudo">
    <Estado tipo="vazio" texto={t("hino.nao_encontrado")}>
      {#snippet acao()}<a class="botao" href="/">{t("biblioteca.titulo")}</a>{/snippet}
    </Estado>
  </main>
{:else}
  <Barra
    titulo={tituloComNumero(hino.numero, tituloDoHino(hino, i18n.idioma))}
    subtitulo={subtitulo}
    lang={idiomaConteudo}
    {voltar}
    rotuloVoltar={t("nav.voltar")}
    acao={mostrarAndamento || mostrarKaraoke || temAudio ? acoesDoTopo : undefined}
  />

  <!-- Na aba Partitura a coluna perde o limite de 40rem (até 64rem): numa tela larga (celular deitado, tablet) a partitura de paisagem usa a
       largura toda, em vez de uma faixa estreita no meio. -->
  <main class="coluna conteudo" class:partitura-larga={aba === "partitura"}>
    <!-- A gravação do Gravador segue com o hino aberto (o serviço do Android a mantém): o aviso "Gravando · Parar" fica à vista nas abas Letra e Partitura.
         Na aba Ouvir ele some: o botão de gravar logo abaixo do tocar já é o "parar gravação" (e o Parar do hino para música e gravação juntas). -->
    <AvisoGravando oculto={temAudio && aba === "ouvir"} />
    {#key hino.numero}<RetornoDaGravacao />{/key}
    <!-- Os dois painéis ficam montados (só um visível): o som não para ao trocar de aba. -->
    <div role="tabpanel" id="painel-letra" aria-labelledby={abas.length > 1 ? "aba-letra" : undefined} hidden={aba !== "letra"}>
      <PainelDaLetra {partes} idioma={idiomaConteudo} {aceso} {temAudio} />
    </div>

    {#if temAudio}
      <div role="tabpanel" id="painel-ouvir" aria-labelledby="aba-ouvir" hidden={aba !== "ouvir"}>
        {#key hino.numero}
          <Player {hino}>
            {#snippet extra()}<GravarComHino {hino} />{/snippet}
          </Player>
          <!-- Os créditos da obra: o quarto cartão do acordeão da aba Ouvir (fechado; só nesta aba). -->
          <CreditosDoHino {hino} semAviso />
        {/key}
      </div>
    {/if}

    {#if temPartitura}
      <div role="tabpanel" id="painel-partitura" aria-labelledby="aba-partitura" hidden={aba !== "partitura"}>
        {#snippet tonsDaPartitura()}<TonsDaPartitura numero={hino.numero} {daPartitura} />{/snippet}
        {#key `${hino.numero}:${daPartitura.tom}`}
          <Partitura numero={hino.numero} tom={daPartitura.tom} acoes={daPartitura.estado === "tem" && !doExtra ? tonsDaPartitura : undefined} descricao={descricaoDaPartitura} estado={daPartitura.estado} ativa={aba === "partitura"} compassos={hino.compassos ?? null} karaoke={karaoke && compassosOk} aoCarregar={retomada.aoPartituraCarregada} />
        {/key}
      </div>
    {/if}
    <!-- Sem áudio não há aba Ouvir: os créditos ficam sob as abas. O aviso de risco alto vale para qualquer aba, com ou sem áudio. -->
    {#if !temAudio}<CreditosDoHino {hino} semAviso />{/if}
    <AvisoDeRisco {hino} />
  </main>

  <!-- As abas ficam embaixo (ao alcance do polegar); com o celular deitado, numa barra lateral à esquerda. -->
  {#if abas.length > 1}
    <Abas
      abas={abas.map((id) => ({ id, rotulo: t(ROTULOS[id]) }))}
      selecionada={aba}
      aoSelecionar={trocarAba}
      rotulo={t("hino.abas")}
    />
  {/if}
{/if}

<style>
  main.partitura-larga { max-width: 64rem; }
  .botao-icone { min-width: 3rem; padding: 0; }
  .acoes-do-topo { display: inline-flex; align-items: center; gap: var(--espaco-p); }
  .chave-karaoke[aria-pressed="true"], .chave-tela[aria-pressed="true"] { border: 0.125rem solid var(--ouro-linha); }
</style>
