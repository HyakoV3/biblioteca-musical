<script lang="ts">
  import type { Snippet } from "svelte";
  import Icone from "./Icone.svelte";

  // Cartão recolhível (<details>): o desenho dos cartões do player e de Ajustes. Mostra o título e, à direita, um resumo opcional
  // (visível mesmo com o cartão fechado: recolher não esconde o que importa) e o sinal de abrir ou fechar. O estado de aberto é de quem usa
  // (`bind:aberto`), que o lembra ou não. `name` junta cartões num acordeão nativo (abrir um fecha os outros); `grade` dá ao corpo o
  // espaçamento em grade do player. O título é um <h2> DENTRO do <summary> (o HTML permite título no summary): o leitor de tela continua achando os
  // cartões pela navegação por títulos, e o <summary> segue sendo o botão que abre e fecha (conferido na árvore de acessibilidade do Chrome). O resumo é
  // um texto ou um trecho (por exemplo, um ícone e um número). `aoAlternar` avisa só quando a PESSOA abre ou fecha (clique, Enter ou Espaço no título),
  // com o novo estado: uma abertura feita pelo programa (um link que leva a este cartão) não passa por ele, e assim quem lembra o estado grava só o
  // que a pessoa escolheu. `acao` (opcional) é um controle que fica SEMPRE à vista na linha do título, mesmo com o cartão fechado (por exemplo, um
  // seletor de modo): controle dentro do <summary> é HTML inválido (botão dentro do botão do summary, e o clique abriria ou fecharia junto) e o conteúdo do
  // <details> fica oculto quando fechado; então a ação é desenhada sobre a linha do título (`position: absolute` num envoltório `position: relative`, à
  // esquerda do ícone), e o título reserva espaço à direita (margem) para não passar por baixo dela. Em largura estreita (até 26rem (416 px) de cartão) a ação passa
  // para uma segunda linha, logo abaixo do título, e o <summary> reserva essa altura.
  // Ordem do foco (WCAG 2.4.3): a ação tem de seguir o título tanto na tela quanto na tabulação. FECHADO, ela fica fora do <details>, logo depois dele no
  // DOM (título, ação: a ordem da tela). ABERTO, o conteúdo do <details> vem antes dela no DOM, e a tabulação seria título, conteúdo, ação (a tela mostra
  // título, ação, conteúdo); por isso, com o cartão aberto, a MESMA ação é renderizada como primeiro item do corpo (ainda com a posição sobre a linha do
  // título): título, ação, conteúdo. Só uma cópia existe por vez (nunca há dois grupos de rádio nem nomes repetidos); o estado do controle é de quem usa.
  // Sem `acao`, o cartão é o <details> sozinho, igual ao de sempre.
  let {
    titulo,
    resumo,
    aberto = $bindable(false),
    name,
    id,
    grade = false,
    acao,
    aoAlternar,
    children,
  }: {
    titulo: string;
    resumo?: string | Snippet;
    aberto?: boolean;
    name?: string;
    id?: string;
    grade?: boolean;
    acao?: Snippet;
    aoAlternar?: (aberto: boolean) => void;
    children: Snippet;
  } = $props();
</script>

{#snippet detalhes()}
  <details class="cartao" {id} {name} bind:open={aberto}>
    <summary class:reserva={acao} onclick={() => aoAlternar?.(!aberto)}>
      <h2 class="titulo">{titulo}</h2>
      <span class="direita">
        {#if resumo}<span class="resumo">{#if typeof resumo === "string"}{resumo}{:else}{@render resumo()}{/if}</span>{/if}
        <Icone nome={aberto ? "fechar" : "abrir"} tamanho={24} />
      </span>
    </summary>
    <div class="corpo" class:grade>
      {#if acao && aberto}<div class="acao">{@render acao()}</div>{/if}
      {@render children()}
    </div>
  </details>
{/snippet}

{#if acao}
  <div class="com-acao">
    {@render detalhes()}
    {#if !aberto}<div class="acao">{@render acao()}</div>{/if}
  </div>
{:else}
  {@render detalhes()}
{/if}

<style>
  summary {
    display: flex; justify-content: space-between; align-items: center; gap: var(--espaco); min-height: var(--toque); box-sizing: border-box;
    padding: 0.5rem 0.9rem; font-weight: 600; cursor: pointer; list-style: none;
  }
  summary::-webkit-details-marker { display: none; }
  /* O <h2> não muda o desenho: o tamanho e o peso são os do summary. */
  .titulo { margin: 0; font: inherit; }
  .direita { display: inline-flex; align-items: center; gap: 0.4rem; min-width: 0; }
  .resumo { display: inline-flex; align-items: center; gap: var(--espaco-p); font-weight: 400; color: var(--suave); font-size: 0.9rem; text-align: end; }
  .corpo { padding: 0.2rem 0.9rem 0.9rem; }
  .corpo.grade { display: grid; gap: 0.8rem; }

  /* Com ação: o envoltório é a referência da posição e do container query (só na largura). A ação fica sobre a linha do título, à esquerda do ícone
     (0.9rem do respiro + 1.5rem (24 px) do ícone + 0.4rem do vão), com a largura de --acao-largura (padrão 16.5rem (264 px): cabem os três botões de "Só a minha voz" nos três idiomas, o mais largo é "Desactivado"); o título reserva essa largura. */
  .com-acao { position: relative; container-type: inline-size; --acao-largura: 16.5rem; --acao-altura: 3.4rem; }
  .acao { position: absolute; inset-block-start: 0; inset-inline-end: 2.8rem; display: flex; align-items: center; width: var(--acao-largura); height: calc(var(--acao-altura) + 0.5rem); }
  .acao > :global(*) { flex: 1; min-width: 0; }
  summary.reserva { min-height: calc(var(--acao-altura) + 0.5rem); }
  /* O espaço da ação é tirado do título (e não do padding do <summary>), para o ícone ficar na borda direita: o título termina 0.5rem antes da ação. */
  .reserva .titulo { margin-inline-end: calc(var(--acao-largura) + 0.9rem - var(--espaco)); }
  /* Estreito: a ação desce para uma segunda linha, na largura toda do cartão; o <summary> cresce para dar a altura (a primeira linha mantém os 3rem do alvo de toque). */
  @container (max-width: 31rem) {
    .acao { inset-block-start: var(--toque); inset-inline: 0.9rem; width: auto; height: auto; }
    .reserva .titulo { margin-inline-end: 0; }
    summary.reserva { align-items: flex-start; padding-block: 0.75rem 0; min-height: calc(var(--toque) + var(--acao-altura) + 0.5rem); }
  }
</style>
