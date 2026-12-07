<script lang="ts">
  // Barra de progresso que também avança e retrocede. O que se VÊ é a mesma barra de sempre (trilha `--borda`, preenchimento
  // `--ouro-linha`, as cores de cada tema); por cima fica um <input type="range"> nativo e transparente, que dá o toque, o
  // arraste, o teclado e o leitor de tela sem ter cor própria (o controle nativo usaria o azul do sistema, fora do tema).
  // Enquanto a pessoa arrasta, mostra o ponto escolhido; o som só muda ao SOLTAR, porque reposicionar a música inteira a cada
  // pixel pesaria no celular.
  import { i18n } from "#lib/i18n/index.svelte";
  import { formatarTempo, fracao } from "./tempo";

  let {
    decorrido,
    duracao,
    habilitado,
    aoBuscar,
    fino = false,
    previa = $bindable(null),
    rotulo,
    laco,
  }: {
    decorrido: number;
    duracao: number;
    habilitado: boolean;
    /** Chamado ao soltar, com o ponto escolhido em segundos. */
    aoBuscar: (segundos: number) => void;
    /** Versão do miniplayer: fio de 0,25rem, sem o ponto de arrastar, numa faixa de toque menor. */
    fino?: boolean;
    /** O ponto que a pessoa está arrastando (nulo quando não arrasta), para quem mostra o tempo ao lado. */
    previa?: number | null;
    /** O nome acessível da barra; o padrão é o genérico "Progresso da reprodução". */
    rotulo?: string;
    /** I-16: o trecho que repete, em segundos (a mesma régua de `decorrido`): desenha a faixa dele na barra e entra no texto lido. */
    laco?: { inicio: number; fim: number };
  } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  const mostrado = $derived(previa ?? decorrido);
  const maximo = $derived(Math.max(1, Math.ceil(Number.isFinite(duracao) ? duracao : 0)));
  const progresso = $derived(t("player.progresso", { atual: formatarTempo(mostrado), total: formatarTempo(duracao) }));
  const valorTexto = $derived(laco ? `${progresso}, ${t("audio.laco_repetindo", { inicio: formatarTempo(laco.inicio), fim: formatarTempo(laco.fim) })}` : progresso);

  function soltou(e: Event) {
    const v = Number((e.currentTarget as HTMLInputElement).value);
    previa = null;
    aoBuscar(v);
  }
</script>

<div class="busca" class:fino class:desabilitado={!habilitado} style:--f={fracao(mostrado, duracao)}>
  <div class="trilho"><div class="preenchido"></div></div>
  {#if laco}<span class="faixa-laco" aria-hidden="true" style:--li={fracao(laco.inicio, duracao)} style:--lf={fracao(laco.fim, duracao)}></span>{/if}
  {#if !fino}<span class="ponto" aria-hidden="true"></span>{/if}
  <input
    class="busca-entrada"
    type="range"
    min="0"
    max={maximo}
    step="1"
    value={mostrado}
    disabled={!habilitado}
    aria-label={rotulo ?? t("player.progresso_rotulo")}
    aria-valuetext={valorTexto}
    oninput={(e) => (previa = Number(e.currentTarget.value))}
    onchange={soltou}
    onblur={() => (previa = null)}
    onpointercancel={() => (previa = null)}
  />
</div>

<style>
  /* A faixa de toque é um espaço RESERVADO no layout (2,5rem; 1,25rem no miniplayer, onde fica no topo, acima dos botões):
     não invade os controles vizinhos, então não rouba toques de ninguém. */
  .busca { position: relative; display: flex; align-items: center; height: 2.5rem; --ponto: 1.375rem; }
  .busca.fino { height: 1.25rem; --ponto: 0rem; } /* sem ponto desenhado: o polegar nativo também tem largura 0 */
  .busca.desabilitado { opacity: 0.5; }

  /* Mesmo desenho de antes: trilha `--borda` com preenchimento `--ouro-linha` (as cores de cada tema). O preenchimento termina
     no centro do ponto, que nunca passa das pontas da barra. */
  .trilho { width: 100%; height: 0.5rem; border-radius: 0.25rem; background: var(--borda); overflow: hidden; }
  .fino .trilho { height: 0.25rem; border-radius: 0; }
  /* Alto contraste (I-06): a trilha fica mais grossa (no miniplayer, que tem 1,25rem de faixa, passa de 0,25rem a 0,375rem). */
  :global(:root[data-tema="alto-contraste"]) .trilho { height: 0.75rem; }
  :global(:root[data-tema="alto-contraste"]) .fino .trilho { height: 0.375rem; }
  .preenchido { height: 100%; width: calc(var(--ponto) / 2 + (100% - var(--ponto)) * var(--f)); background: var(--ouro-linha); }
  .ponto {
    position: absolute; top: 50%; left: calc((100% - var(--ponto)) * var(--f)); margin-top: calc(var(--ponto) / -2);
    width: var(--ponto); height: var(--ponto); box-sizing: border-box; border-radius: 50%;
    background: var(--ouro-linha); border: 0.1875rem solid var(--superficie); box-shadow: 0 0 0 0.0625rem var(--ouro-linha);
  }

  /* I-16: a faixa do trecho que repete, por cima da trilha. Não é só cor: uma moldura (contorno no `--texto`, que contrasta em todos os temas,
     inclusive o Alto contraste) com as pontas mais grossas marca o início e o fim; no miniplayer, mais baixa, cabe no fio. Começa e termina onde o
     preenchimento estaria nesses pontos. */
  .faixa-laco {
    position: absolute; top: 50%; height: 1rem; margin-top: -0.5rem; pointer-events: none; box-sizing: border-box;
    left: calc(var(--ponto) / 2 + (100% - var(--ponto)) * var(--li)); width: calc((100% - var(--ponto)) * (var(--lf) - var(--li)));
    border: 0.125rem solid var(--texto); border-inline-width: 0.25rem; border-radius: 0.25rem;
  }
  .fino .faixa-laco { height: 0.75rem; margin-top: -0.375rem; border-width: 0.0625rem; border-inline-width: 0.1875rem; border-radius: 0.125rem; }

  .busca-entrada { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; -webkit-appearance: none; appearance: none; }
  /* O toque e o arraste são mapeados pela geometria do polegar NATIVO (transparente). Com o mesmo tamanho do ponto desenhado, o
     ponto, o preenchimento e o valor escolhido coincidem até nas pontas (o polegar padrão tem ~1rem, e o desenhado, 1,375rem). */
  .busca-entrada::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: var(--ponto); height: var(--ponto); }
  .busca-entrada::-moz-range-thumb { width: var(--ponto); height: var(--ponto); border: 0; }
  .busca-entrada:disabled { cursor: default; }

  /* Foco: o input é transparente, então o anel (o do app: 0,1875rem de `--foco`) vai na barra e no ponto. */
  .busca:has(.busca-entrada:focus-visible) .trilho,
  .busca:has(.busca-entrada:focus-visible) .ponto { outline: var(--anel-foco); outline-offset: var(--anel-foco-recuo); }
</style>
