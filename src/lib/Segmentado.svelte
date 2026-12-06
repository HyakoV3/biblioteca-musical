<script lang="ts" generics="T extends string | number">
  import { nomeAcessivelDaOpcao } from "./nomeAcessivel";
  import Icone from "./Icone.svelte";
  import type { IconeNome } from "./icones";
  // Escolha única em uma pílula só (controle segmentado): as opções ficam lado a lado dentro de um contorno com o canto do app (0.75rem), e a selecionada é um retângulo arredondado
  // próprio, preenchido e com anel (o formato diz "esta", e não só a cor). São botões de rádio de verdade: setas, Tab e leitor de tela funcionam como num grupo de rádio.
  // O grupo é de quem usa (um <fieldset> com legenda); aqui só estão as opções.
  let {
    nome,
    valor,
    opcoes,
    aoEscolher,
  }: {
    /** O `name` dos botões de rádio. */
    nome: string;
    valor: T;
    /** Com `icone`, a opção mostra só o desenho (para ganhar largura); o `rotulo` continua sendo o nome acessível e a dica (title). */
    /** `subtitulo`: uma segunda linha, menor e em tom suave, sob o rótulo (ex.: "Científica" sob "Lá4 = 440 Hz"); faz parte do texto visível e do nome acessível. */
    opcoes: { valor: T; rotulo: string; aria?: string; icone?: IconeNome; subtitulo?: string }[];
    aoEscolher: (v: T) => void;
  } = $props();
</script>

<div class="segmentado">
  {#each opcoes as o (o.valor)}
    <label class:ativo={valor === o.valor}>
      <input class="radio-oculto" type="radio" name={nome} value={o.valor} checked={valor === o.valor} aria-label={o.icone ? (o.aria ?? o.rotulo) : nomeAcessivelDaOpcao(o)} onchange={() => aoEscolher(o.valor)} />
      <span class:so-icone={o.icone} class:com-sub={o.subtitulo} title={o.icone ? o.rotulo : undefined}>{#if o.icone}<Icone nome={o.icone} tamanho={22} />{:else}{o.rotulo}{#if o.subtitulo}<small class="sub">{o.subtitulo}</small>{/if}{/if}</span>
    </label>
  {/each}
</div>

<style>
  .segmentado { display: flex; flex-wrap: wrap; gap: 0.15rem; padding: 0.2rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); }
  label { position: relative; flex: 1 1 0; min-width: min-content; }
  /* Cada opção tem o seu canto (0.55rem = o da pílula menos o respiro de dentro): a selecionada é um retângulo arredondado inteiro, e não um bloco de cantos retos. */
  span { display: flex; align-items: center; justify-content: center; min-height: var(--toque-minimo); box-sizing: border-box; padding: 0 0.4rem; border-radius: 0.55rem; text-align: center; line-height: 1.2; overflow-wrap: break-word; color: var(--texto); }
  /* A opção só com ícone é estreita: não cresce (flex) além do necessário e o alvo de toque continua com a altura mínima. */
  label:has(.so-icone) { flex: 0 0 auto; min-width: var(--toque-minimo); }
  /* Com subtítulo: o rótulo em cima e o subtítulo embaixo, menor (0.8rem, como o texto de apoio do app) e em tom suave, sem negrito mesmo na opção escolhida. */
  .com-sub { flex-direction: column; gap: 0.05rem; padding-block: 0.25rem; }
  .sub { font-size: 0.8rem; font-weight: 400; line-height: 1.2; color: var(--suave); }
  .ativo span { background: color-mix(in srgb, var(--acento) 18%, var(--superficie)); box-shadow: inset 0 0 0 0.125rem var(--acento); font-weight: 700; }
  input:focus-visible + span { outline: var(--anel-foco); outline-offset: 0.0625rem; }
  input:disabled + span { opacity: 0.6; }
</style>
