<script lang="ts">
  import Icone from "./Icone.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { ALTURAS, LADOS } from "./posicaoTroca";
  import { posicaoTroca } from "./posicaoTroca.svelte";

  // A seção "Botão de troca rápida" (I-49) dentro do cartão Aparência de Ajustes: o lado e a altura do botão. Era um cartão à parte; desde a I-65 é um subtítulo da Aparência,
  // porque os dois mudam o desenho da tela. Sem estado próprio de aberto: abre e fecha com a Aparência.
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
</script>

<!-- O botão de troca rápida (I-49) NÃO aparece nesta tela, então a seção traz um mini-celular com o botão no lugar escolhido (decorativo: o lado e a altura em texto estão nos controles).
     Mexe no mesmo estado do arrasto por toque longo, para quem não consegue o gesto. -->
<div id="secao-troca">
  <h3 class="sub" id="titulo-troca">{t("ajustes.troca")}</h3>
  <div class="troca-previa">
    <div class="mini-celular" aria-hidden="true">
      <span class="mini-botao" data-lado={posicaoTroca.atual.lado} data-altura={posicaoTroca.atual.altura}><Icone nome="trocar" tamanho={18} /></span>
    </div>
    <div class="troca-texto"><LinhaComInfo curto={t("ajustes.troca_explica_curto")} completo={t("ajustes.troca_explica")} id="troca-explica" /></div>
  </div>
  <p class="rotulo-grupo" id="rotulo-troca-lado">{t("ajustes.troca_lado")}</p>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-troca-lado">
    <Segmentado nome="troca-lado" valor={posicaoTroca.atual.lado} opcoes={LADOS.map((id) => ({ valor: id, rotulo: t(`troca.lado.${id}`) }))} aoEscolher={(id) => (posicaoTroca.atual = { ...posicaoTroca.atual, lado: id })} />
  </fieldset>
  <p class="rotulo-grupo" id="rotulo-troca-altura">{t("ajustes.troca_altura")}</p>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-troca-altura">
    <Segmentado nome="troca-altura" valor={posicaoTroca.atual.altura} opcoes={ALTURAS.map((id) => ({ valor: id, rotulo: t(`troca.altura.${id}`) }))} aoEscolher={(id) => (posicaoTroca.atual = { ...posicaoTroca.atual, altura: id })} />
  </fieldset>
  <p class="meta uma-linha">{t("ajustes.troca_dica_curto")}</p>
</div>

<style>
  /* O subtítulo no desenho dos do Conteúdo (hinário, partituras, sons): caixa alta, menor e suave. */
  .sub { margin: 1.1rem 0 0.4rem; font-size: 0.85rem; letter-spacing: 0.05em; text-transform: uppercase; color: var(--suave); }
  /* O mini-celular do botão de troca: uma moldura 9:16 com o botão em uma das 6 posições (lado x altura), do tamanho real em proporção. */
  .troca-previa { display: flex; align-items: center; gap: var(--espaco-g); margin-bottom: 0.25rem; }
  .troca-texto { flex: 1; min-width: 0; }
  /* A dica de gesto fica sempre visível, em uma linha: se não couber (letra grande), termina em "…". */
  .uma-linha { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .mini-celular { position: relative; flex: none; width: 4.5rem; aspect-ratio: 9 / 16; box-sizing: border-box; border: 0.125rem solid var(--suave); border-radius: 0.6rem; background: var(--superficie); }
  .mini-botao { position: absolute; display: grid; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: var(--ouro-linha); color: var(--texto); }
  .mini-botao[data-lado="esquerda"] { left: 0.25rem; }
  .mini-botao[data-lado="direita"] { right: 0.25rem; }
  .mini-botao[data-altura="alta"] { top: 12%; }
  .mini-botao[data-altura="media"] { top: calc(50% - 0.75rem); }
  .mini-botao[data-altura="baixa"] { bottom: 14%; }
</style>
