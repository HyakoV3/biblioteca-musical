<script lang="ts">
  import type { Snippet } from "svelte";
  import "./partitura.css";
  import { tick, untrack } from "svelte";
  import Aviso from "./Aviso.svelte";
  import { biblioteca, type Compassos } from "./biblioteca.svelte";
  import type { Tom } from "./partituras/tipos";
  import { compassoDoPonto } from "./compassos";
  import { acesasDoPonto, indexarNotas, mesmasNotas, temNotas, type Acesa, type NotaDoDesenho } from "./notas";
  import { reproducao } from "./reproducao.svelte";
  import Estado from "./Estado.svelte";
  import { traduzirErro } from "./erros";
  import { i18n } from "./i18n/index.svelte";
  import { propsControleTamanho, rotulosControleTamanho } from "./controleTamanho";
  import { CONSULTA_PAISAGEM, ESCALAS_PARTITURA, ZOOM_PADRAO, escalaDoZoom, limitarZoom, varianteDaTela, type EstadoPartitura, type Variante } from "./partitura";
  import { lerZoomPartitura, salvarZoomPartitura } from "./preferencias";
  import ControleDeTamanho from "./ControleDeTamanho.svelte";
  import { andarCurva, criarCurva, removerCurva, type CurvaAcesa } from "./partituraCurva";
  import { aCadaQuadro, criarBarra, criarHalo, criarRetangulo, medirCaixa, sistemasDosCompassos } from "./partituraDestaque";
  import { FOLGA_REM, alvoDaRolagem, alvoHorizontal, faixaUtil, mapaDeLinhas, precisaDecidir } from "./rolagemPartitura";
  import { pausaAcabou, zerar as esquecerRolagemManual } from "./rolagemManual";
  import { revisaoDaRolagemDoApp } from "./trocaRapida";

  // O painel da aba Partitura (I-08). Com a partitura do hino instalada, mostra o SVG que o Rust entrega (já conferido na
  // importação e de novo na leitura) embutido na página, para seguir o tema; sem nenhuma partitura instalada, avisa e leva a Ajustes.
  // `compassos` e `karaoke` (I-12, fase B): com o karaokê ligado e o hino tocando, o compasso que toca fica destacado e a partitura rola até ele.
  let { numero, tom = null, descricao = "", estado, ativa, compassos = null, karaoke = false, aoCarregar, acoes }: { numero: number; tom?: Tom | null; descricao?: string; estado: EstadoPartitura; ativa: boolean; compassos?: Compassos | null; karaoke?: boolean; aoCarregar?: () => void; acoes?: Snippet } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  /** Só o pacote de exemplo está instalado (nenhum hinário baixado). */
  const exemplo = $derived(biblioteca.pacote?.exemplo ?? false);

  // --- Zoom: lembrado no aparelho e igual em todos os hinos. ---
  let passo = $state(lerZoomPartitura());
  const escala = $derived(escalaDoZoom(passo));
  function mudarZoom(acao: "menos" | "padrao" | "mais") {
    passo = acao === "padrao" ? ZOOM_PADRAO : limitarZoom(passo + (acao === "mais" ? 1 : -1));
    salvarZoomPartitura(passo);
  }

  // --- Versão: o SVG é pré-desenhado (quebras de linha fixas), então há uma versão para a tela estreita (retrato) e outra para a larga
  // (paisagem). Segue a janela: ao virar o celular a outra versão entra. ---
  let larga = $state(false);
  $effect(() => {
    const consulta = matchMedia(CONSULTA_PAISAGEM);
    larga = consulta.matches;
    const mudou = (e: MediaQueryListEvent) => (larga = e.matches);
    consulta.addEventListener("change", mudou);
    return () => consulta.removeEventListener("change", mudou);
  });
  const variante = $derived<Variante>(varianteDaTela(larga));

  // --- Carga: sozinha só na primeira vez que cada versão é preciso (o SVG tem até algumas centenas de KB); a que já foi lida fica guardada,
  // então virar o celular de volta não lê de novo. Se falhar, o aviso de erro traz o botão "Tentar de novo" (não repete sozinha ao
  // trocar de aba: isso esconderia o erro). ---
  type Carga = { svg: string } | { erro: string };
  let cargas = $state<Record<Variante, Carga | null>>({ retrato: null, paisagem: null });
  const pediu: Record<Variante, boolean> = { retrato: false, paisagem: false };
  const lendo: Record<Variante, boolean> = { retrato: false, paisagem: false }; // uma leitura de cada vez por versão
  const carga = $derived(cargas[variante]);
  async function lerCarga(v: Variante): Promise<Carga> {
    try {
      if (tom === null) return { erro: traduzirErro(JSON.stringify(["sem_partitura", String(numero)]), t) };
      return { svg: await biblioteca.lerPartitura(numero, v === "paisagem", tom) };
    } catch (e) {
      return { erro: traduzirErro(String(e), t) };
    }
  }
  async function carregar(v: Variante) {
    if (lendo[v]) return;
    lendo[v] = true;
    cargas[v] = null; // volta ao "Carregando..."
    try {
      cargas[v] = await lerCarga(v);
      await tick();
      aoCarregar?.(); // a página reaplica a rolagem lembrada, que só cabe depois de a partitura ocupar a altura dela
    } finally {
      lendo[v] = false;
    }
  }
  $effect(() => {
    const v = variante;
    if (estado !== "tem" || !ativa || pediu[v]) return;
    pediu[v] = true;
    void carregar(v);
  });

  // --- Karaokê: destaca o compasso que toca. O destaque é um retângulo desenhado ATRÁS do compasso (primeiro filho do `g.measure`, que é o
  // N-ésimo do SVG: a ordem escrita, a mesma dos índices que o conversor emite), então vale em qualquer tema: as notas ficam por cima.
  // Os elementos SVG em si são feitos em `partituraDestaque.ts`; aqui fica o que está aceso e quando limpar. ---
  let folha = $state<HTMLDivElement>();
  let compassoAceso = -1; // o índice destacado agora (não reativo: só o DOM muda)
  let retangulo: SVGRectElement | null = null;
  let barra: SVGLineElement | null = null; // a linha dourada à esquerda do compasso que toca (como a barra da estrofe da vez na letra)
  // I-26, por nota: cada nota e pausa do SVG traz o instante em que soa dentro do compasso (`data-t` e `data-f`, ver `notas.ts`). As
  // soando agora ganham um halo dourado ATRÁS (a nota fica na cor do tema), e o retângulo do compasso vira só um fundo mais fraco.
  let indiceNotas: NotaDoDesenho<Element>[][] | null = null; // lido do SVG na primeira vez que se precisa
  let notasAcesas: NotaDoDesenho<Element>[] = [];
  let aureolas: SVGEllipseElement[] = [];
  let porNota = false; // o SVG traz o tempo das notas (uma partitura de um pacote antigo não traz: fica só o compasso)
  let curvasAcesas: CurvaAcesa[] = [];
  let curvasPedidas: NotaDoDesenho<Element>[] = []; // as curvas da última chamada, mesmo as que não puderam ser desenhadas (senão uma ignorada refaria tudo a cada quadro)
  // I-56, a rolagem: o que decide para onde a tela vai (as contas estão em `rolagemPartitura.ts`; aqui, o estado e as medidas). Nada disto é reativo.
  let compassoAtual: number | null = null; // o compasso que toca agora (a rolagem lê daqui, no laço de quadros)
  let linhas: number[] | null = null; // a linha de música de cada compasso, montada uma vez por SVG
  let linhaAlinhada: number | null = null; // a linha a que a tela já foi levada (separada de `compassoAceso`: a virada de `porNota` limpa o destaque, não a rolagem)
  let compassoAlinhado: number | null = null; // o mesmo, na horizontal (por compasso)
  let pendente = false; // algo (zoom, salto, voltar à aba, SVG novo, retomar) pede para decidir de novo, mesmo na mesma linha
  let revisaoDoSalto: number | null = null;
  let revisaoDoApp = revisaoDaRolagemDoApp();
  let tocandoAntes = false;
  let gatilho = $state(0); // acorda o efeito do karaokê quando o zoom muda (pausado, nada mais o faria)
  const reduzirMovimento = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function limparCurvas() {
    for (const c of curvasAcesas) removerCurva(c);
    curvasAcesas = [];
    curvasPedidas = [];
  }

  function limparNotas() {
    limparCurvas();
    limparHalos();
  }

  function limparHalos() {
    for (const a of aureolas) a.remove();
    aureolas = [];
    notasAcesas = [];
  }

  function limparMarcas() {
    retangulo?.remove();
    retangulo = null;
    barra?.remove();
    barra = null;
  }

  function limparDestaque() {
    limparMarcas();
    compassoAceso = -1;
    limparNotas();
  }

  /** Põe o halo nas notas que soam agora e tira o das que pararam; a luz da ligadura anda a cada chamada. Só recria o desenho quando o conjunto muda. */
  function destacarNotas(acesas: Acesa<Element>[]) {
    destacarCurvas(acesas.filter((a) => a.n.ligadura));
    const novas = acesas.filter((a) => !a.n.ligadura).map((a) => a.n);
    if (mesmasNotas(novas, notasAcesas)) return;
    limparHalos();
    notasAcesas = novas;
    for (const { el } of novas) {
      const halo = criarHalo(el);
      if (halo) aureolas.push(halo);
    }
  }

  function destacarCurvas(curvas: Acesa<Element>[]) {
    const mesmas = curvas.length === curvasPedidas.length && curvas.every((c, i) => c.n === curvasPedidas[i]);
    if (!mesmas) {
      limparCurvas();
      curvasPedidas = curvas.map((c) => c.n);
      for (const { n } of curvas) {
        const nova = criarCurva(n);
        if (nova) curvasAcesas.push(nova);
      }
    }
    for (const c of curvasAcesas) andarCurva(c, curvas.find((x) => x.n === c.n)?.local ?? c.n.f, reduzirMovimento);
  }

  /** Marca o compasso: o fundo (só sem o tempo das notas) e a barra dourada, ambos atrás das notas. */
  function marcarCompasso(medida: SVGGElement, caixa: DOMRect) {
    const folga = Math.min(caixa.width, caixa.height) * 0.04;
    // O fundo (retângulo) só existe quando a partitura NÃO traz o tempo das notas (pacote antigo): lá ele é o único destaque. Com o tempo das notas,
    // o compasso é mostrado só pela barra dourada à esquerda, e o halo da nota fica sozinho (o fundo o apagava).
    let ancora: Element | null = null;
    if (!porNota) {
      retangulo = criarRetangulo(caixa, folga);
      medida.insertBefore(retangulo, medida.firstChild);
      ancora = retangulo;
    }
    barra = criarBarra(caixa, folga);
    medida.insertBefore(barra, ancora ? ancora.nextSibling : medida.firstChild); // atrás das notas: primeiro filho, ou logo depois do retângulo
  }

  function destacar(indice: number | null) {
    const alvo = indice ?? -1;
    if (alvo === compassoAceso) return;
    limparMarcas();
    compassoAceso = alvo;
    compassoAtual = indice;
    if (indice === null || !folha) return;
    const medida = folha.querySelectorAll<SVGGElement>("svg g.measure")[indice];
    const caixa = medida ? medirCaixa(medida) : null; // sem o compasso (índice fora do desenho) ou sem layout (painel escondido): não destaca
    if (!medida || !caixa || caixa.width === 0 || caixa.height === 0) return;
    marcarCompasso(medida, caixa);
  }

  /** Leva a tela à linha de agora: a linha no topo da área útil (ou ao topo da página, na linha 0), a menos que ela e a seguinte já caibam. */
  function rolarVertical(linha: number) {
    if (!folha) return;
    // Sem `g.system` no desenho, cada compasso é a própria linha.
    const unidades = folha.querySelectorAll("svg g.system");
    const el = (unidades.length ? unidades : folha.querySelectorAll("svg g.measure"));
    const atual = el[linha]?.getBoundingClientRect();
    if (!atual || atual.height === 0) return; // sem layout (painel escondido)
    const doc = document.documentElement;
    const alvo = alvoDaRolagem({
      linha,
      atual,
      seguinte: el[linha + 1]?.getBoundingClientRect() ?? null,
      faixa: faixaUtil(),
      scrollY: window.scrollY,
      scrollMax: doc.scrollHeight - window.innerHeight,
      folga: FOLGA_REM * (parseFloat(getComputedStyle(doc).fontSize) || 16),
    });
    // Sem `behavior`: a suavidade (ou o corte seco, com "reduzir movimento") vem do CSS (movimento.css).
    if (alvo !== null) window.scrollTo({ top: alvo });
  }

  /** Com zoom acima de 100% o compasso pode sair da região para os lados: rola só a `.rolagem`, por compasso. */
  function rolarHorizontal(indice: number) {
    const regiao = folha?.parentElement;
    const medida = folha?.querySelectorAll("svg g.measure")[indice];
    if (!regiao || !medida) return;
    const alvo = alvoHorizontal({ compasso: medida.getBoundingClientRect(), regiao: regiao.getBoundingClientRect(), scrollLeft: regiao.scrollLeft, scrollMaxX: regiao.scrollWidth - regiao.clientWidth });
    if (alvo !== null) regiao.scrollTo({ left: alvo });
  }

  /**
   * A decisão da rolagem. Só roda dentro do laço de quadros (ou num quadro depois de um salto ou do zoom, pausado), nunca no passo síncrono que a aba e a retomada
   * cancelam; custa duas comparações enquanto nada muda e só mede o layout quando há o que decidir. Tocando, espera a pausa depois de a pessoa rolar à mão e então
   * leva a tela à linha de AGORA.
   */
  function rolarSePreciso(tocando: boolean) {
    const indice = compassoAtual;
    if (indice === null || !folha) return;
    linhas ??= mapaDeLinhas(sistemasDosCompassos(folha));
    const linha = linhas[indice] ?? null;
    const vertical = precisaDecidir({ linha, linhaAlinhada, pendente });
    const horizontal = precisaDecidir({ linha: indice, linhaAlinhada: compassoAlinhado, pendente });
    if (!vertical && !horizontal) return;
    if (tocando && !pausaAcabou(performance.now())) return; // a próxima passada tenta de novo
    if (vertical && linha !== null) rolarVertical(linha);
    if (horizontal) rolarHorizontal(indice);
    linhaAlinhada = linha;
    compassoAlinhado = indice;
    pendente = false;
  }

  /** Um quadro com o hino tocando: o destaque e, se o app rolou a página por conta própria (aba, retomada), marca a decisão; depois a rolagem. */
  function quadro() {
    atualizarKaraoke();
    const doApp = revisaoDaRolagemDoApp();
    if (doApp !== revisaoDoApp) {
      revisaoDoApp = doApp;
      pendente = true; // o karaokê vence a rolagem lembrada
    }
    rolarSePreciso(true);
  }

  // O SVG foi trocado (outra versão, ou lido de novo): o retângulo e o índice guardados eram do DOM antigo.
  $effect(() => {
    void carga;
    void folha;
    untrack(() => {
      retangulo = null;
      barra = null;
      compassoAceso = -1;
      linhas = null; // o mapa de linhas era do DOM antigo
      linhaAlinhada = null;
      compassoAlinhado = null;
      pendente = true;
      // Os halos, as curvas e as notas lidas eram do DOM antigo.
      aureolas = [];
      curvasAcesas = [];
      curvasPedidas = [];
      notasAcesas = [];
      indiceNotas = null;
      porNota = false;
    });
  });

  /** Relê onde o hino está e põe o destaque do compasso e das notas nesse ponto. */
  function atualizarKaraoke() {
    const ponto = reproducao.ponto(numero);
    if (!folha) return;
    // O índice das notas vem ANTES do destaque do compasso: com tempo por nota o compasso não leva o fundo.
    indiceNotas ??= indexarNotas(folha.querySelectorAll("svg g.measure"));
    const tem = temNotas(indiceNotas);
    if (tem !== porNota) {
      porNota = tem;
      limparDestaque(); // trocou o jeito de mostrar o compasso: refaz do zero
    }
    destacar(compassoDoPonto(compassos, ponto));
    destacarNotas(tem ? acesasDoPonto(compassos, ponto, indiceNotas) : []);
  }

  // Mudar o zoom muda a altura das linhas: realinha (hoje o compasso podia sair da tela até a próxima troca).
  $effect(() => {
    void escala;
    untrack(() => {
      pendente = true;
      gatilho++;
    });
  });

  // Enquanto toca, lê o relógio do áudio a cada quadro (o `decorrido` do store só anda a cada 200 ms); parado ou pausado, lê uma vez a cada
  // mudança. Fora da aba, com o karaokê desligado ou sem compassos, não gasta nada e o destaque some.
  $effect(() => {
    const ligado = karaoke && ativa && !!compassos && !!folha && !!carga && "svg" in carga;
    void variante;
    const tocando = reproducao.estado === "tocando";
    void reproducao.atual;
    void gatilho;
    // Um salto (arrastar a barra, pausar e retomar): zera a pausa da rolagem manual e alinha na hora, tocando ou pausado.
    const salto = reproducao.revisaoDoPonto;
    untrack(() => {
      const saltou = revisaoDoSalto !== null && salto !== revisaoDoSalto;
      if (saltou) {
        esquecerRolagemManual();
        pendente = true;
      }
      revisaoDoSalto = salto;
      if (tocando && !tocandoAntes) pendente = true; // retomar: leva a tela à linha de agora (esperando o resto da pausa, se houver)
      if (!tocando && tocandoAntes && !saltou) pendente = false; // pausar não leva a tela a lugar nenhum
      tocandoAntes = tocando;
    });
    // Pausado, a posição só muda quando a pessoa arrasta a barra de progresso (o store anda o `decorrido`): relê então. Tocando, o laço de quadros
    // abaixo já lê o relógio do áudio, e depender do `decorrido` (que anda a cada 200 ms) só recriaria o laço à toa.
    if (!tocando) {
      void reproducao.decorrido;
      // (`revisaoDoPonto`, lido acima, avisa quando o som terminou de ir ao ponto escolhido: o `decorrido` muda antes)
    }
    if (!ligado) {
      untrack(() => {
        limparDestaque();
        compassoAtual = null;
        linhaAlinhada = null;
        compassoAlinhado = null;
        pendente = true; // voltar à aba, ou ligar o karaokê: alinha à linha de agora
      });
      return;
    }
    untrack(atualizarKaraoke);
    if (tocando) return aCadaQuadro(quadro);
    // Pausado só rola depois de um pedido (salto, zoom, desenho novo): pausar, ou rolar à mão, não leva a tela de volta sozinho.
    if (pendente) {
      const id = requestAnimationFrame(() => rolarSePreciso(false));
      return () => cancelAnimationFrame(id);
    }
  });
</script>

{#if estado !== "tem"}
  <!-- Nenhum pacote com partituras foi importado: a aba existe para dizer isso e levar a quem importa. -->
  <div class="sem-pacote" role="status">
    <h2>{t("partitura.sem_pacote_titulo")}</h2>
    <!-- Com só o pacote de exemplo as partituras não têm onde entrar (o Baixar delas fica desabilitado em Ajustes): manda baixar o hinário antes. -->
    <p>{t(exemplo ? "partitura.sem_hinario_texto" : "partitura.sem_pacote_texto")}</p>
    <a class="botao primario" href={exemplo ? "/ajustes?abrir=hinario" : "/ajustes?abrir=partituras"}>{t("partitura.abrir_ajustes")}</a>
  </div>
{:else}
  <div class="barra-zoom">
    <ControleDeTamanho
      rotulos={rotulosControleTamanho(t, { grupo: "partitura.zoom", diminuir: "partitura.diminuir", restaurar: "partitura.restaurar", aumentar: "partitura.aumentar" }, ESCALAS_PARTITURA[ZOOM_PADRAO])}
      {...propsControleTamanho(passo, ESCALAS_PARTITURA.length, ZOOM_PADRAO, mudarZoom)}
    />
    <!-- Os botões da página (a troca de instrumento) ficam na MESMA linha do zoom, à direita. -->
    {#if acoes}{@render acoes()}{/if}
  </div>

  {#if carga === null}
    <Estado tipo="carregando" texto={t("partitura.carregando")} />
  {:else if "erro" in carga}
    <Aviso tipo="erro">{t("partitura.erro", { erro: carga.erro })}</Aviso>
    <button class="botao tentar" onclick={() => carregar(variante)}>{t("erro.tentar")}</button>
  {:else}
    {#if escala > 1}<p class="dica">{t("partitura.dica")}</p>{/if}
    <!-- Uma região que rola para os lados precisa receber o foco do teclado (quem não usa toque não alcançaria o resto). -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="rolagem" role="region" aria-label={t("partitura.rolagem", { numero })} tabindex="0">
      <div class="folha" role="img" aria-label={descricao ? `${t("partitura.aria", { numero })}. ${descricao}` : t("partitura.aria", { numero })} data-variante={variante} style:--zoom={escala} bind:this={folha}>
        <!-- O SVG vem do Rust já limpo (src-tauri/src/svg.rs: lista de permitidos, sem CSS nem script, ids com prefixo). -->
        {@html carga.svg}
      </div>
    </div>
  {/if}
{/if}

<style>
  .sem-pacote { display: flex; flex-direction: column; align-items: center; gap: 0.8rem; padding: 2rem 1rem; text-align: center; }
  .sem-pacote h2 { margin: 0; font-size: 1.15rem; }
  .sem-pacote p { margin: 0; color: var(--suave); line-height: 1.5; }

  /* Barra de zoom: o mesmo controle de tamanho da barra da letra (ControleDeTamanho), à esquerda como lá. */
  .barra-zoom { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin: 0 0 1rem; }
  .tentar { display: block; margin: 0 auto; }
  .dica { margin: 0 0 0.6rem; font-size: 0.9rem; color: var(--suave); }

  /* A folha é a partitura do tamanho escolhido; passando da largura da tela, rola para os lados. O que o SVG desenha fica dentro
     dela: o <svg> raiz sai do Rust com overflow hidden, e este contêiner também recorta. */
  .rolagem { overflow-x: auto; overflow-y: hidden; background: var(--superficie); border: 0.0625rem solid var(--borda); border-radius: var(--raio); }
  /* Abaixo de 100% a folha fica mais estreita que a região e centralizada; acima, passa da região (as margens automáticas valem 0 e a região rola). */
  .folha { width: calc(100% * var(--zoom, 1)); margin-inline: auto; color: var(--texto); }

  /* O SVG embutido segue o tema: tudo é desenhado em currentColor (o `color="black"` do arquivo perde para esta regra). As regras
     abaixo são o que o <style> do Verovio fazia e o app descarta na importação (um <style> em SVG embutido valeria para a página
     inteira): negrito, itálico e traço. Escopadas à folha. Conferido: com elas o desenho é o mesmo (docs/FORMATO.md). */
  .folha :global(svg) { display: block; width: 100%; height: auto; color: var(--texto); fill: currentColor; }
  .folha :global(svg path), .folha :global(svg ellipse), .folha :global(svg polygon), .folha :global(svg polyline), .folha :global(svg rect) { stroke: currentColor; }
  .folha :global(svg g.ending), .folha :global(svg g.fing), .folha :global(svg g.reh), .folha :global(svg g.tempo) { font-weight: bold; }
  .folha :global(svg g.dir), .folha :global(svg g.dynam), .folha :global(svg g.mNum) { font-style: italic; }
  .folha :global(svg g.label) { font-weight: normal; }
  .folha :global(svg g.placeholder) { visibility: hidden; }
  /* A marca de andamento que o autor escreveu na partitura ("♩ = 112 - 144") é sujeira no desenho: o andamento de verdade está no botão do topo (e na aba Ouvir). */
  .folha :global(svg g.tempo) { display: none; }
  /* Karaokê (I-12, fase B): o compasso que toca. Dourado do tema, translúcido e ATRÁS das notas; o contorno tem 0,125 rem na tela em qualquer zoom (em rem, como o resto: acompanha o tamanho da fonte do sistema). Usa só
     cores do tema (no alto contraste, amarelo sobre preto: o contorno carrega o destaque e o preenchimento escurece o fundo, sem apagar as notas). */
  .folha :global(svg rect.destaque-compasso) {
    fill: var(--ouro); fill-opacity: 0.3; stroke: var(--ouro-linha); stroke-width: 0.125rem; vector-effect: non-scaling-stroke; pointer-events: none;
  }
  /* Karaokê por nota (I-26): o halo atrás de cada nota e pausa que soa. A nota fica na cor do tema, por cima. Com o tempo das notas o compasso não leva fundo nem borda
     (só a barra dourada abaixo). No alto contraste (amarelo sobre preto) o preenchimento quase some e o contorno carrega o destaque, para não apagar a nota. */
  .folha :global(svg ellipse.destaque-nota) {
    fill: var(--ouro); fill-opacity: 0.55; stroke: var(--ouro-linha); stroke-width: 0.125rem; vector-effect: non-scaling-stroke; pointer-events: none;
  }
  :global(:root[data-tema="alto-contraste"]) .folha :global(svg ellipse.destaque-nota) { fill-opacity: 0.18; stroke-width: 0.1875rem; }
  /* A ligadura: a faixa larga e translúcida ATRÁS da curva (a folga de luz, como o halo da nota), o traço dourado fino por cima e o ponto brilhante na
     ponta, tudo recortado da esquerda para a direita conforme a primeira nota soa. Largura de 0,6 rem na tela em qualquer zoom. */
  .folha :global(svg path.faixa-ligadura) {
    fill: var(--ouro); stroke: var(--ouro); stroke-width: 0.6rem; stroke-linejoin: round; stroke-linecap: round; opacity: 0.5;
    vector-effect: non-scaling-stroke; pointer-events: none;
  }
  :global(:root[data-tema="alto-contraste"]) .folha :global(svg path.faixa-ligadura) { opacity: 0.3; }
  .folha :global(svg circle.ponto-ligadura) { fill: var(--ouro); stroke: var(--ouro-linha); stroke-width: 0.125rem; vector-effect: non-scaling-stroke; pointer-events: none; }
  .folha :global(svg path.destaque-ligadura) {
    fill: var(--ouro); fill-opacity: 0.9; stroke: var(--ouro-linha); stroke-width: 0.125rem; vector-effect: non-scaling-stroke; pointer-events: none;
  }
  /* A barra dourada à esquerda do compasso que toca (como a barra da estrofe da vez na letra): diz qual é o compasso. */
  .folha :global(svg line.barra-compasso) { stroke: var(--ouro-linha); stroke-width: 0.25rem; stroke-linecap: butt; vector-effect: non-scaling-stroke; pointer-events: none; }
</style>
