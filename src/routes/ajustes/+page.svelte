<script lang="ts">
  import { onMount, tick } from "svelte";
  import { page } from "$app/state";
  import BotaoInfo from "#lib/BotaoInfo.svelte";
  import Icone from "#lib/Icone.svelte";
  import type { Chave } from "#lib/i18n/pt";
  import { sons } from "#lib/sons/pacotes.svelte";
  import { formatarMB } from "#lib/sons/formato";
  import { bytesDoPacote, bytesParaBaixar } from "#lib/sons/tipos";
  import Aviso from "#lib/Aviso.svelte";
  import Cartao from "#lib/Cartao.svelte";
  import LinhaPacote from "#lib/LinhaPacote.svelte";
  import Barra from "#lib/Barra.svelte";
  import { biblioteca } from "#lib/biblioteca.svelte";
  import { IDIOMAS, i18n, type Idioma } from "#lib/i18n/index.svelte";
  import { usarVoltar } from "#lib/navegacao";
  import { ESTILOS, TEMAS, estilo, tema } from "#lib/tema.svelte";
  import { ALTURAS, LADOS } from "#lib/posicaoTroca";
  import { posicaoTroca } from "#lib/posicaoTroca.svelte";
  import { traduzirErro, traduzirErroDoDownload } from "#lib/erros";
  import { listaCurta } from "#lib/pacote";
  import { andamentoDe as andamentoDaLinha, erroDoSom, removerHinario, type ResultadoDaAcao } from "#lib/ajustesAcoes";
  import { aplicarAcordeao, ouvintesDoAcordeao } from "#lib/ajustesLembrado";
  import { acaoDasPartituras as montarAcaoDasPartituras, estadoDoTom, resumoDoConteudo } from "#lib/ajustesTextos";
  import { hinario } from "#lib/hinario/hinario.svelte";
  import DiagnosticoSom from "#lib/DiagnosticoSom.svelte";
  import CartaoSaida from "#lib/CartaoSaida.svelte";
  import CartaoGravacao from "#lib/CartaoGravacao.svelte";
  import CartoesSobre from "#lib/CartoesSobre.svelte";
  import EstadoDoApp from "#lib/EstadoDoApp.svelte";
  import Segmentado from "#lib/Segmentado.svelte";
  import { NOTACOES, NUMERACOES } from "#lib/notacao";
  import { notacao } from "#lib/notacao.svelte";
  import { oitavas } from "#lib/oitavas.svelte";
  import { instalando } from "#lib/instalando.svelte";
  import { partituras } from "#lib/partituras/partituras.svelte";
  import type { Tom } from "#lib/partituras/tipos";
  import { lerAjustes, lerCiente, salvarAjustes, salvarCiente } from "#lib/preferencias";
  // O aviso "app independente e não oficial": fica na tela até a pessoa dizer "Concordo"; aí some e a escolha é guardada.
  let ciente = $state(lerCiente());
  function concordar() {
    salvarCiente();
    ciente = true;
  }

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  const voltar = usarVoltar();

  let resultado = $state<ResultadoDaAcao | null>(null);
  // Cada bloco é um cartão recolhível, fechado de saída: a linha de resumo ao lado do título mostra o estado sem abrir. Aparência, Idioma e
  // Conteúdo lembram se a pessoa os deixou abertos (`prefs.ajustes`); Sobre e Créditos abrem sempre fechados.
  const lembrado = aplicarAcordeao(lerAjustes());
  const { lembrar, esquecerOsLembrados } = ouvintesDoAcordeao(lembrado);
  let aparenciaAberta = $state(lembrado.aparencia);
  let idiomaAberto = $state(lembrado.idioma);
  let infoOitavas = $state(false);
  let conteudoAberto = $state(lembrado.conteudo);
  let trocaAberta = $state(false);
  let diagnosticoAberto = $state(false);
  let diagnosticoN = $state(0);

  // O botão "Abrir Ajustes" da aba Partitura traz `?abrir=partituras` (ou `?abrir=hinario`, com o pacote de exemplo): abre o Conteúdo e rola até as partituras (ou ao hinário). Essa abertura NÃO é lembrada. Não conto
  // com a abertura automática do <details> ao seguir um #hash (depende da versão da WebView): o cartão é aberto por aqui.
  // A rolagem espera o conteúdo carregar: antes disso o bloco do hinário (acima) ocupa outra altura, e rolar cedo para o alvo errado.
  const alvoDoLink = page.url.searchParams.get("abrir");
  let rolou = false;
  onMount(() => {
    if (alvoDoLink === "partituras" || alvoDoLink === "hinario") conteudoAberto = true;
    if (alvoDoLink === "partituras") gerenciando = true; // quem veio pelo "+" quer escolher instrumentos: a lista já abre
  });
  $effect(() => {
    if (rolou || !biblioteca.pacote || (alvoDoLink !== "partituras" && alvoDoLink !== "hinario") || !conteudoAberto) return;
    rolou = true;
    void tick().then(() => document.getElementById(alvoDoLink)?.scrollIntoView({ block: "start" }));
  });
  // --- Hinário: baixar do servidor (o texto e a música dos hinos não vão dentro do app) e remover, no molde das partituras. ---
  const hinarioInstalado = $derived(biblioteca.pacote !== null && !biblioteca.pacote.exemplo);
  // Cada bloco diz, numa linha só, quantos itens tem, o tamanho e o estado: "480 hinos · 4,1 MB · Instalado".
  const quantosHinos = $derived(hinarioInstalado && biblioteca.pacote ? biblioteca.pacote.hinario.hinos.length : 0);
  const estadoHinario = $derived.by(() => {
    const instalado = hinario.desatualizado ? `${t("hinario.instalado")} · ${t("partituras.atualizacao")}` : t("hinario.instalado");
    const estado = hinarioInstalado ? instalado : hinario.disponivel ? t("hinario.nao_instalado") : t("hinario.indisponivel");
    return [hinarioInstalado ? i18n.tn("plural.hinos", quantosHinos) : null, hinario.disponivel ? formatarMB(hinario.bytes, i18n.idioma) : null, estado].filter(Boolean).join(" · ");
  });
  const erroDoHinario = $derived(traduzirErroDoDownload(hinario.andamento.erro, t));

  // --- Partituras (I-08): baixar do servidor e remover, no molde dos sons gravados. ---
  // Há um pacote por instrumento (tom). `instaladas` é quantas partituras o tom mostrado tem (0 sem nenhum tom instalado): é o número dos resumos.
  const instaladas = $derived(partituras.ativo ? (biblioteca.pacote?.partituras[partituras.ativo]?.length ?? 0) : 0);
  // Com só o pacote de exemplo, as partituras que aparecem são as EMBUTIDAS no app (tom Dó): não há o que remover nem baixar por cima.
  const embutidas = $derived(biblioteca.pacote?.exemplo === true && instaladas > 0);
  // "clarinete, trompete… · 480 partituras · 19,4 MB · Instalada" ou "… · 19,4 MB · Não instalada" (o de cada tom).
  // A ação única das partituras: o que será baixado e/ou atualizado, o tamanho somado e o rótulo do botão. `null` sem nada a fazer.
  const acaoDasPartituras = $derived(montarAcaoDasPartituras(t));
  // O 2º ⓘ some quando não há mais atualização: a explicação volta a começar fechada na próxima vez que aparecer.
  $effect(() => {
    if (partituras.aAtualizar.length === 0) explicacoes.atualizacao = false;
  });
  const tonsComErro = $derived(partituras.tons.filter((l) => l.andamento.fase === "erro"));
  // O card das partituras é um resumo (o que está instalado, o que tem atualização, o instrumento mostrado); a lista dos 7 instrumentos, com a escolha múltipla,
  // abre sob "Gerenciar instrumentos…". Abre sozinha, uma vez, quando nada está instalado, quando um download começa ou quando algo dá erro (o progresso e o aviso
  // ficam dentro dela); depois disso fica como a pessoa deixou (não fecha sozinha ao terminar o primeiro download).
  let gerenciando = $state(false);
  let decididaSozinha = false;
  $effect(() => {
    if (decididaSozinha || !biblioteca.pacote) return;
    if (partituras.instalados.length === 0 || partituras.ocupado || tonsComErro.length > 0) {
      decididaSozinha = true;
      gerenciando = true;
    }
  });
  const listaAberta = $derived(gerenciando);
  const nomeDoTom = (tom: Tom) => t(`partituras.tom.${tom}`);
  const resumoDasPartituras = $derived.by(() => {
    if (embutidas) return t("partituras.embutidas", { total: i18n.tn("plural.partituras", instaladas) });
    if (partituras.instalados.length === 0) return t("partituras.resumo_nenhuma");
    const texto = t("partituras.resumo_instaladas", { lista: partituras.instalados.map(nomeDoTom).join(", ") });
    const n = partituras.aAtualizar.length;
    return n > 0 ? `${texto} · ● ${i18n.tn("plural.atualizacoes", n)}` : texto;
  });
  // A explicação de cada seção aparece enquanto o conteúdo NÃO está instalado (é a hora em que ela serve) e some depois; o ⓘ a traz de volta.
  let explicacoes = $state({ hinario: false, partituras: false, sons: false, atualizacao: false });
  const algumSomInstalado = $derived(sons.pacotes.some((p) => sons.pacoteInstalado(p)));
  // O erro do download: código do pacote (rede, integridade...) ou texto do Rust (JSON de códigos), traduzido.

  // --- Resumos dos cartões fechados. ---
  const resumoAparencia = $derived(
    // O Alto contraste tem paleta própria e ignora o estilo: só ele aparece.
    tema.atual === "alto-contraste" ? t("tema.alto-contraste") : `${t(`tema.${tema.atual}`)} · ${t(`estilo.${estilo.atual}`)}`,
  );
  const resumoConteudo = $derived(resumoDoConteudo(t, { instaladas, quantosHinos, algumSomInstalado, temErroNasPartituras: tonsComErro.length > 0 }));

  async function remover() {
    resultado = await removerHinario(t);
  }
  const andamentoDe = (prefixo: "hinario" | "partituras" | "sons", a: Parameters<typeof andamentoDaLinha>[2]) => andamentoDaLinha(t, prefixo, a);
</script>

<svelte:head><title>{t("ajustes.titulo")} · Biblioteca Musical</title></svelte:head>

<!-- "Em nome do Senhor Jesus": ao lado do título quando cabe e, se não couber (tela estreita, letra grande), na linha de baixo, à direita (`quebra`): o título não quebra no meio da palavra. -->
<!-- As opções de um grupo de escolha única (segmentos): um rádio escondido por opção, com o ✓ na escolhida. O texto de cada opção vem de `rotulo` (cada chamada monta a chave literal, e o build confere que a tradução existe). -->
{#snippet opcoes(nome: string, ids: readonly string[], atual: string, escolher: (id: string) => void, rotulo: (id: string) => string)}
  {#each ids as id}
    <label class:ativo={atual === id}>
      <input class="radio-oculto" type="radio" name={nome} value={id} checked={atual === id} onchange={() => escolher(id)} />
      <span class="opcao-tema">{#if atual === id}<Icone nome="ok" tamanho={18} />{/if}{rotulo(id)}</span>
    </label>
  {/each}
{/snippet}

<!-- O título de uma seção do Conteúdo. Instalada a seção, a explicação some e o ⓘ ao lado a mostra ou esconde (aria-controls só enquanto o texto existe). -->
{#snippet cabecalho(chave: "hinario" | "partituras" | "sons", titulo: string, instalado: boolean, id?: string)}
  <div class="cab-secao linha-entre">
    <h3 class="sub" class:primeiro={chave === "hinario"} {id}>{titulo}</h3>
    <span class="botoes-cab">
    {#if instalado}
      <button
        type="button"
        class="info"
        aria-expanded={explicacoes[chave]}
        aria-controls={explicacoes[chave] ? `explica-${chave}` : undefined}
        aria-label={t("ajustes.explicacao", { secao: titulo })}
        onclick={() => (explicacoes[chave] = !explicacoes[chave])}
      >
        <Icone nome="info" tamanho={20} />
      </button>
    {/if}
    {#if chave === "partituras" && partituras.aAtualizar.length > 0}
      <!-- Segundo ⓘ: o que é a atualização e quais instrumentos têm pacote novo (o resumo só leva o ponto e a contagem). -->
      <button
        type="button"
        class="info"
        aria-expanded={explicacoes.atualizacao}
        aria-controls={explicacoes.atualizacao ? "explica-atualizacao" : undefined}
        aria-label={t("partituras.atualizacao_aria")}
        onclick={() => (explicacoes.atualizacao = !explicacoes.atualizacao)}
      >
        <Icone nome="info" tamanho={20} />
      </button>
    {/if}
    {#if chave === "partituras"}
      <!-- A lista dos instrumentos abre e fecha por aqui, na mesma coluna dos chevrons dos cartões: seta para baixo (fechada) e para cima (aberta). -->
      <button
        type="button"
        class="alterna-lista"
        id="partituras-gerenciar"
        aria-expanded={listaAberta}
        aria-controls={listaAberta ? "partituras-lista" : undefined}
        aria-label={listaAberta ? t("partituras.fechar_lista") : t("partituras.gerenciar")}
        disabled={partituras.ocupado}
        onclick={() => (gerenciando = !gerenciando)}
      >
        <Icone nome={listaAberta ? "fechar" : "abrir"} tamanho={24} />
      </button>
    {/if}
    </span>
  </div>
{/snippet}

<Barra titulo={t("ajustes.titulo")} {voltar} rotuloVoltar={t("nav.voltar")} quebra>
  {#snippet acao()}<span class="nome-senhor">{t("sobre.nome_titulo")}</span>{/snippet}
</Barra>

<main class="coluna conteudo">
  <!-- Aviso: o app não tem ligação com a CCB. Vem antes do "Sobre", em destaque. -->
  <!-- Some depois do "Concordo" (a escolha fica guardada no aparelho). -->
  {#if !ciente}
    <section id="aviso-independente">
      <Aviso tipo="info">
        <strong>{t("sobre.aviso_titulo")}</strong><br />{t("sobre.aviso")}
        {#snippet acao()}<button class="botao primario" id="aviso-concordo" onclick={concordar}>{t("sobre.aviso_concordo")}</button>{/snippet}
      </Aviso>
    </section>
  {/if}

  <section>
    <Cartao name="ajustes" id="cartao-aparencia" titulo={t("ajustes.aparencia")} resumo={resumoAparencia} bind:aberto={aparenciaAberta} aoAlternar={lembrar("aparencia")}>
      <!-- Duas escolhas que se combinam: o modo (claro ou escuro) e o estilo de cor. O próprio rótulo visível dá o nome
           ao grupo (aria-labelledby), então texto visível e nome acessível são sempre o mesmo. -->
      <p class="rotulo-grupo" id="rotulo-modo">{t("ajustes.modo")}</p>
      <fieldset class="grupo-segmentado" aria-labelledby="rotulo-modo">
        <Segmentado
          nome="tema"
          valor={tema.atual}
          opcoes={TEMAS.map((id) => ({ valor: id, rotulo: t(`tema.${id}`), icone: id === "sistema" ? ("automatico" as const) : undefined }))}
          aoEscolher={(id) => (tema.atual = id)}
        />
      </fieldset>
      <p class="rotulo-grupo" id="rotulo-estilo">{t("ajustes.estilo")}</p>
      <!-- O Alto contraste tem paleta própria: com ele o estilo não vale, então o grupo fica desativado e uma nota diz por quê. -->
      <fieldset class="segmentos" aria-labelledby="rotulo-estilo" disabled={tema.atual === "alto-contraste"}>
        {@render opcoes("estilo", ESTILOS, estilo.atual, (id) => (estilo.atual = id as typeof estilo.atual), (id) => t(`estilo.${id as (typeof ESTILOS)[number]}`))}
      </fieldset>
      {#if tema.atual === "alto-contraste"}<p class="meta">{t("ajustes.estilo_alto_contraste")}</p>{/if}
    </Cartao>
  </section>

  <section>
    <!-- O botão de troca rápida (I-49) NÃO aparece nesta tela, então o cartão traz um mini-celular com o botão no lugar escolhido (decorativo: o lado e a altura em texto estão nos controles).
         Mexe no mesmo estado do arrasto por toque longo, para quem não consegue o gesto. -->
    <Cartao name="ajustes" id="cartao-troca" titulo={t("ajustes.troca")} resumo={`${t(`troca.lado.${posicaoTroca.atual.lado}`)} · ${t(`troca.altura.${posicaoTroca.atual.altura}`)}`} bind:aberto={trocaAberta} aoAlternar={esquecerOsLembrados}>
      <div class="troca-previa">
        <div class="mini-celular" aria-hidden="true">
          <span class="mini-botao" data-lado={posicaoTroca.atual.lado} data-altura={posicaoTroca.atual.altura}><Icone nome="trocar" tamanho={18} /></span>
        </div>
        <p class="meta">{t("ajustes.troca_explica")}</p>
      </div>
      <p class="rotulo-grupo" id="rotulo-troca-lado">{t("ajustes.troca_lado")}</p>
      <fieldset class="grupo-segmentado" aria-labelledby="rotulo-troca-lado">
        <Segmentado nome="troca-lado" valor={posicaoTroca.atual.lado} opcoes={LADOS.map((id) => ({ valor: id, rotulo: t(`troca.lado.${id}`) }))} aoEscolher={(id) => (posicaoTroca.atual = { ...posicaoTroca.atual, lado: id })} />
      </fieldset>
      <p class="rotulo-grupo" id="rotulo-troca-altura">{t("ajustes.troca_altura")}</p>
      <fieldset class="grupo-segmentado" aria-labelledby="rotulo-troca-altura">
        <Segmentado nome="troca-altura" valor={posicaoTroca.atual.altura} opcoes={ALTURAS.map((id) => ({ valor: id, rotulo: t(`troca.altura.${id}`) }))} aoEscolher={(id) => (posicaoTroca.atual = { ...posicaoTroca.atual, altura: id })} />
      </fieldset>
      <p class="meta">{t("ajustes.troca_dica")}</p>
    </Cartao>
  </section>

  <section>
    <Cartao name="ajustes" id="cartao-idioma" titulo={t("ajustes.idioma")} resumo={IDIOMAS[i18n.idioma].nome} bind:aberto={idiomaAberto} aoAlternar={lembrar("idioma")}>
      <select
        aria-label={t("ajustes.idioma")}
        value={i18n.idioma}
        onchange={(e) => (i18n.idioma = e.currentTarget.value as Idioma)}
      >
        <!-- Cada nome está na própria língua: o lang faz o leitor de tela pronunciar certo. -->
        {#each Object.entries(IDIOMAS) as [id, l]}<option value={id} lang={id}>{l.nome}</option>{/each}
      </select>
      <!-- Os nomes das notas (Afinador e tonalidade dos hinos): em sílabas (Dó, Ré, Mi… e Si♭), em letras (C, D, E… e B♭) ou automático (segue o idioma). -->
      <p class="rotulo-grupo" id="rotulo-notas">{t("ajustes.notas")}</p>
      <fieldset class="grupo-segmentado" aria-labelledby="rotulo-notas">
        <Segmentado
          nome="notacao"
          valor={notacao.atual}
          opcoes={NOTACOES.map((id) => ({ valor: id, rotulo: t(`notacao.${id}`), icone: id === "auto" ? ("automatico" as const) : undefined }))}
          aoEscolher={(id) => (notacao.atual = id)}
        />
      </fieldset>
      <!-- A numeração das oitavas (Afinador): na científica o Dó central é o Dó4 e os 440 Hz são o Lá4; nos teclados Yamaha o Dó central é o Dó3 e os 440 Hz são o Lá3. A nota é a mesma. -->
      <div class="linha-info">
        <p class="rotulo-grupo" id="rotulo-oitavas">{t("ajustes.oitavas")}</p>
        <BotaoInfo bind:aberto={infoOitavas} controla="nota-oitavas" rotulo={t("ajustes.explicacao", { secao: t("ajustes.oitavas") })} />
      </div>
      <fieldset class="grupo-segmentado" aria-labelledby="rotulo-oitavas" aria-describedby={infoOitavas ? "nota-oitavas" : undefined}>
        <Segmentado nome="oitavas" valor={oitavas.atual} opcoes={NUMERACOES.map((id) => ({ valor: id, rotulo: t(`oitavas.${id}`), subtitulo: t(`oitavas.${id}_sub`) }))} aoEscolher={(id) => (oitavas.atual = id)} />
      </fieldset>
      {#if infoOitavas}<p class="meta" id="nota-oitavas">{t("ajustes.oitavas_nota")}</p>{/if}
    </Cartao>
  </section>

  <section>
    <CartaoSaida aoAlternar={esquecerOsLembrados} />
  </section>

  <section>
    <!-- O diagnóstico de som: roda só quando a pessoa toca, e o resultado é um arquivo que ela escolhe se compartilha. Fica logo depois da Saída de áudio, que é onde se olha quando o som não sai. -->
    <Cartao name="ajustes" id="cartao-diagnostico" titulo={t("diag.titulo")} resumo={diagnosticoN ? t("diag.resumo_n", { n: diagnosticoN }) : t("diag.resumo_vazio")} bind:aberto={diagnosticoAberto} aoAlternar={esquecerOsLembrados}>
      <DiagnosticoSom aoMudar={(n) => (diagnosticoN = n)} />
    </Cartao>
  </section>

  <section>
    <CartaoGravacao aoAlternar={esquecerOsLembrados} />
  </section>

  <!-- Conteúdo: o hinário, as partituras e os sons gravados no mesmo desenho de linha (LinhaPacote). -->
  <section>
    <Cartao name="ajustes" id="conteudo" titulo={t("ajustes.conteudo")} bind:aberto={conteudoAberto} aoAlternar={lembrar("conteudo")}>
      {#snippet resumo()}{#if resumoConteudo.alerta}<Icone nome="alerta" tamanho={16} /> {/if}{resumoConteudo.texto}{/snippet}
      {@render cabecalho("hinario", t("ajustes.hinario"), hinarioInstalado, "hinario")}
      {#if !hinarioInstalado}
        <p class="hinario-info">
          <strong>{!biblioteca.pacote ? "…" : t("ajustes.hinario_exemplo")}</strong>
          <span class="meta">{!biblioteca.pacote ? "" : t("biblioteca.aviso_exemplo")}</span>
        </p>
      {/if}
      {#if !hinarioInstalado || explicacoes.hinario}<p class="meta" id="explica-hinario">{t("hinario.explica")}</p>{/if}
      <LinhaPacote
        titulo={hinarioInstalado && biblioteca.pacote ? biblioteca.pacote.hinario.hinario.nome : t("hinario.pacote")}
        detalhe={estadoHinario}
        {...andamentoDe("hinario", hinario.andamento)}
        instalado={hinarioInstalado || !!biblioteca.erro}
        rotuloRemover={t("hinario.remover")}
        aoRemover={remover}
        confirmarRemocao={{ titulo: t("ajustes.remover_titulo"), texto: t("ajustes.remover_texto") }}
        desabilitarRemover={instalando.ocupado}
        rotuloAtualizar={hinarioInstalado && hinario.desatualizado ? t("pacote.atualizar", { tamanho: formatarMB(hinario.bytes, i18n.idioma) }) : undefined}
        aoAtualizar={() => hinario.baixar()}
        rotuloBaixar={hinario.disponivel ? t("hinario.baixar", { tamanho: formatarMB(hinario.bytes, i18n.idioma) }) : undefined}
        aoBaixar={() => hinario.baixar()}
        desabilitarBaixar={instalando.ocupado}
      />
      {#if hinario.andamento.fase === "erro"}
        <Aviso tipo="erro">{erroDoHinario}</Aviso>
      {/if}
      {#if biblioteca.erro}
        <!-- O conteúdo instalado não carrega: o botão Remover (acima) volta ao pacote de exemplo, que é a saída quando nem tentar de novo adianta (na tela inicial). -->
        <Aviso tipo="erro">{t("erro.carregar", { erro: traduzirErro(biblioteca.erro, t) })}</Aviso>
      {/if}
      {#if resultado}<Aviso tipo={resultado.tipo}>{resultado.texto}</Aviso>{/if}

      <div id="partituras">
        {@render cabecalho("partituras", t("partituras.titulo"), partituras.instalados.length > 0)}
        {#if partituras.instalados.length === 0 || explicacoes.partituras}<p class="meta" id="explica-partituras">{t("partituras.explica")}</p>{/if}
        {#if !hinarioInstalado}
          <!-- Sem o hinário completo as partituras não têm onde entrar: os botões Baixar ficam desabilitados até o hinário ser baixado. -->
          <p class="meta" id="partituras-precisa-hinario">{t("partituras.precisa_hinario")}</p>
        {/if}
        <p class="meta" id="partituras-resumo">{resumoDasPartituras}</p>
        {#if partituras.aAtualizar.length > 0 && explicacoes.atualizacao}
          <p class="meta" id="explica-atualizacao">{t("partituras.explica_atualizacao", { lista: partituras.aAtualizar.map((l) => nomeDoTom(l.tom)).join(", ") })}</p>
        {/if}
        {#if partituras.instalados.length > 1}
          <!-- Mais de um instrumento instalado: qual aparece na aba Partitura (lembrado neste aparelho). -->
          <p class="rotulo-grupo" id="rotulo-tom-partitura">{t("partituras.mostrar")}</p>
          <fieldset class="segmentos tons" aria-labelledby="rotulo-tom-partitura">
            {@render opcoes("tom-partitura", partituras.instalados, partituras.ativo ?? "", (id) => partituras.escolher(id as Tom), (id) => t(`partituras.curto.${id as Tom}`))}
          </fieldset>
        {/if}
        {#if listaAberta}
        <div id="partituras-lista">
        {#each partituras.tons as l (l.tom)}
          <LinhaPacote
            titulo={t(`partituras.tom.${l.tom}`)}
            detalhe={estadoDoTom(t, l, embutidas)}
            {...andamentoDe("partituras", l.andamento)}
            instalado={l.instalado && !embutidas}
            rotuloRemover={t("partituras.remover")}
            aoRemover={() => l.remover()}
            confirmarRemocao={{ titulo: t("partituras.remover_titulo", { tom: t(`partituras.tom.${l.tom}`) }), texto: t("partituras.remover_texto") }}
            desabilitarRemover={instalando.ocupado}
            rotuloBaixar={t("partituras.baixar", { tamanho: formatarMB(l.bytes, i18n.idioma) })}
            aoBaixar={() => l.baixar()}
            desabilitarBaixar={instalando.ocupado || !hinarioInstalado}
            selecionavel
            selecionado={partituras.marcado(l.tom)}
            aoSelecionar={(sim) => partituras.marcar(l.tom, sim)}
          />
          {#if l.andamento.fase === "erro"}
            <Aviso tipo="erro">{traduzirErroDoDownload(l.andamento.erro, t)}</Aviso>
          {/if}
          {#if l.recusadas.length > 0}
            <Aviso tipo="info">
              {t("partituras.recusadas", {
                total: l.recusadas.length,
                lista: listaCurta(l.recusadas.map((x) => x.numero)),
                motivo: traduzirErro(l.recusadas[0].motivo, t),
              })}
            </Aviso>
          {/if}
        {/each}
        {#if acaoDasPartituras && hinarioInstalado}
          <!-- O botão único: baixa os instrumentos marcados e atualiza os que têm pacote novo, um de cada vez. -->
          <div class="acao-partituras" id="partituras-acao">
            <span class="meta">{acaoDasPartituras.resumo}</span>
            <button class="botao primario" disabled={instalando.ocupado} onclick={() => partituras.baixarPendentes()}>{acaoDasPartituras.rotulo}</button>
          </div>
        {/if}
        </div>
        {/if}
        {#if biblioteca.pacote?.partituras_erro}
          <!-- A pasta de partituras não pôde ser lida: o hinário abre sem elas e o motivo aparece aqui. -->
          <Aviso tipo="erro">{traduzirErro(biblioteca.pacote.partituras_erro, t)}</Aviso>
        {/if}
      </div>

      <div>
        {@render cabecalho("sons", t("sons.titulo"), algumSomInstalado)}
        {#if !algumSomInstalado || explicacoes.sons}<p class="meta" id="explica-sons">{t("sons.explica")}</p>{/if}
        {#each sons.pacotes as p (p.id)}
          {@const and = sons.andamento(p.id)}
          {@const instalado = sons.pacoteInstalado(p)}
          {@const tamanho = formatarMB(bytesDoPacote(p), i18n.idioma)}
          <LinhaPacote
            titulo={t(`sons.pacote_${p.id}` as Chave)}
            detalhe={`${i18n.tn("plural.instrumentos", p.arquivos.length)} · ${tamanho} · ${instalado ? (sons.desatualizado(p) ? `${t("sons.instalado")} · ${t("partituras.atualizacao")}` : t("sons.instalado")) : t("sons.nao_instalado")}`}
            {...andamentoDe("sons", and)}
            {instalado}
            rotuloRemover={t("sons.remover")}
            aoRemover={() => sons.remover(p.id)}
            confirmarRemocao={{ titulo: t("sons.remover_titulo"), texto: t("sons.remover_texto") }}
            rotuloAtualizar={instalado && sons.desatualizado(p) ? t("pacote.atualizar", { tamanho: formatarMB(bytesParaBaixar(p), i18n.idioma) }) : undefined}
            aoAtualizar={() => sons.baixar(p.id)}
            desabilitarBaixar={instalando.ocupado}
            rotuloBaixar={t("sons.baixar", { tamanho: formatarMB(bytesParaBaixar(p), i18n.idioma) })}
            aoBaixar={() => sons.baixar(p.id)}
          />
          {#if and.fase === "erro"}
            <Aviso tipo="erro">{t(erroDoSom(and.erro))}</Aviso>
          {/if}
        {/each}
      </div>
    </Cartao>
  </section>

  <CartoesSobre aoAlternar={esquecerOsLembrados} />

  <!-- Versão e estado (I-27): o último cartão; a `Versão (commit)` fica no resumo, à vista com ele fechado. -->
  <EstadoDoApp aoAlternar={esquecerOsLembrados} />
</main>

<style>
  /* "Em nome do Senhor Jesus": numa linha só, com o tamanho acompanhando a largura da tela. Se não couber ao lado do título, a própria barra o põe na linha de baixo (`quebra`). */
  #aviso-concordo { min-height: var(--toque); }
  .nome-senhor { display: block; white-space: nowrap; font-size: clamp(0.7rem, 3.4vw, 1rem); font-weight: 600; color: var(--suave); text-align: end; }
  section { margin-bottom: 0.9rem; }
  /* O mini-celular do botão de troca: uma moldura 9:16 com o botão em uma das 6 posições (lado x altura), do tamanho real em proporção. */
  .troca-previa { display: flex; align-items: center; gap: var(--espaco-g); margin-bottom: 0.25rem; }
  .troca-previa .meta { margin: 0; }
  .mini-celular { position: relative; flex: none; width: 4.5rem; aspect-ratio: 9 / 16; box-sizing: border-box; border: 0.125rem solid var(--suave); border-radius: 0.6rem; background: var(--superficie); }
  .mini-botao { position: absolute; display: grid; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: var(--ouro-linha); color: var(--texto); }
  .mini-botao[data-lado="esquerda"] { left: 0.25rem; }
  .mini-botao[data-lado="direita"] { right: 0.25rem; }
  .mini-botao[data-altura="alta"] { top: 12%; }
  .mini-botao[data-altura="media"] { top: calc(50% - 0.75rem); }
  .mini-botao[data-altura="baixa"] { bottom: 14%; }

  /* O grupo do controle segmentado (o <fieldset> com a legenda é o rótulo-grupo de cima): sem a moldura padrão do fieldset. */
  .grupo-segmentado { margin: 0; padding: 0; border: 0; min-width: 0; }
  /* O título da seção e o ⓘ na mesma linha; o botão tem alvo de 2,75 rem, mas a margem negativa o deixa sem aumentar a linha. */
  .info {
    flex: none; min-width: 2.75rem; min-height: var(--toque-minimo); margin: -0.7rem -0.6rem -0.7rem 0; display: grid; place-items: center;
    background: transparent; border: 0; border-radius: var(--raio); color: var(--suave); cursor: pointer;
  }
  .info[aria-expanded="true"] { color: var(--ouro-linha); }
  .sub { margin: 1.1rem 0 0.2rem; font-size: 0.85rem; letter-spacing: 0.05em; text-transform: uppercase; color: var(--suave); }
  .sub.primeiro { margin-top: 0.4rem; }
  select {
    width: 100%; box-sizing: border-box; /* ocupa toda a largura, como as opções de aparência */
    min-height: var(--toque); font-size: 1rem; padding: 0 0.6rem; border-radius: var(--raio);
    border: var(--borda-padrao); background: var(--superficie); color: var(--texto);
  }
  /* Aparência: três opções lado a lado; a escolhida tem "✓", negrito e borda de acento (não só cor). */
  .acao-partituras { display: grid; gap: var(--espaco); margin: 0.6rem 0; }
  .rotulo-grupo { margin: 0.9rem 0 0.35rem; font-size: 0.9rem; color: var(--suave); }
  /* O rótulo com o ⓘ à direita; o ⓘ tem margem negativa e não aumenta a linha. */
  .linha-info { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .rotulo-grupo:first-of-type { margin-top: 0.4rem; }
  .segmentos { display: flex; gap: 0.4rem; margin: 0; padding: 0; border: 0; }
  /* "Mostrar partitura em": nomes curtos, 3 a 4 por linha no celular em pé. */
  .segmentos.tons { display: grid; grid-template-columns: repeat(auto-fit, minmax(4.25rem, 1fr)); }
  .segmentos.tons span { padding-inline: 0.25rem; }
  .botoes-cab { display: flex; align-items: center; }
  .botoes-cab:has(.alterna-lista) .info { margin-right: 0; } /* o chevron é quem fica na coluna da direita */
  .alterna-lista {
    flex: none; min-width: 2.75rem; min-height: var(--toque-minimo); margin: -0.7rem -0.6rem -0.7rem 0; display: grid; place-items: center;
    background: transparent; border: 0; border-radius: var(--raio); color: var(--suave); cursor: pointer;
  }
  .alterna-lista:disabled { opacity: 0.5; cursor: default; }
  .alterna-lista[aria-expanded="true"] { color: var(--ouro-linha); }
  .segmentos:disabled { opacity: 0.6; }
  .segmentos:disabled input { cursor: not-allowed; }
  .segmentos label { position: relative; flex: 1; }
  .segmentos span {
    display: flex; align-items: center; justify-content: center; min-height: var(--toque); box-sizing: border-box;
    padding: 0 0.5rem; text-align: center; border-radius: var(--raio); font-size: 0.95rem;
    border: var(--borda-padrao); background: var(--superficie); color: var(--texto);
  }
  .opcao-tema { display: inline-flex; align-items: center; justify-content: center; gap: 0.3rem; }
  .segmentos .ativo span { border: var(--borda-destaque); font-weight: 700; }
  .segmentos input:focus-visible + span { outline: var(--anel-foco); outline-offset: var(--anel-foco-recuo); }
  /* Os botões do hinário ficam sempre lado a lado, cada um com metade da linha; o texto quebra em duas linhas quando não cabe. */
  .hinario-info { display: grid; gap: 0.15rem; margin: 0.2rem 0 0.4rem; }
</style>
