// Onde o botão de troca rápida (I-49) fica quando a faixa "Gravando · Parar" está à vista: o botão desvia dela em vez de cobri-la. Puro (sem DOM), em rem; a medida da faixa vem de `espacoLivre.ts`.
import { FOLGA_BORDA, TAMANHO_BOTAO, limitesDeY, pontoDa, type Alvo, type EspacoLivre, type Ponto, type Posicao } from "./posicaoTroca";

/** A faixa "Gravando · Parar" (AvisoGravando), em rem: o retângulo dela na janela (topo, base, esquerda e direita). Ela faz parte da página, então rola junto; quem mede é `espacoLivre.ts`. */
export type FaixaGravando = { topo: number; baixo: number; esquerda: number; direita: number };

/**
 * A altura (y, em rem) do botão de troca quando a faixa "Gravando" está à vista: sem faixa, ou sem encostar nela (com a folga de sempre; a conta horizontal está em `pontoComFaixa`), o botão fica onde a pessoa o deixou
 * (a posição guardada não muda). Se encostaria, passa para o lado da faixa que cabe entre `minY` e `maxY` e fica mais perto; se nenhum lado cabe (tela muito baixa), vai para o
 * lado com mais espaço, no limite da tela. Só desloca a posição mostrada: nada é gravado.
 */
export function limitarPosicaoDaTroca(a: { y: number; altura: number; faixaGravando: FaixaGravando | null; minY: number; maxY: number }): number {
  const { y, altura, faixaGravando: f, minY, maxY } = a;
  if (!f || y + altura + FOLGA_BORDA <= f.topo || y >= f.baixo + FOLGA_BORDA) return y;
  const abaixo = f.baixo + FOLGA_BORDA;
  const acima = f.topo - FOLGA_BORDA - altura;
  const cabe = (v: number) => v >= minY && v <= maxY;
  const candidatos = [abaixo, acima].filter(cabe).sort((p, q) => Math.abs(p - y) - Math.abs(q - y));
  if (candidatos.length) return candidatos[0];
  const espacoAbaixo = maxY - abaixo;
  const espacoAcima = acima - minY;
  return Math.min(maxY, Math.max(minY, espacoAbaixo >= espacoAcima ? abaixo : acima));
}

/** Onde o botão aparece: o ponto de encaixe da posição guardada, desviado da faixa "Gravando" (se estiver à vista) dentro dos limites do espaço livre. */
export function pontoComFaixa(p: Posicao, tela: { espaco: EspacoLivre; faixaGravando: FaixaGravando | null }): Ponto {
  const ponto = pontoDa(p, tela.espaco);
  const f = tela.faixaGravando;
  // A faixa fica na coluna central e o botão na borda: em tela larga (celular deitado) eles não se cruzam, e então o botão não sai do lugar.
  const separados = !f || ponto.x + TAMANHO_BOTAO + FOLGA_BORDA <= f.esquerda || ponto.x >= f.direita + FOLGA_BORDA;
  if (separados) return ponto;
  const y = limitarPosicaoDaTroca({ y: ponto.y, altura: TAMANHO_BOTAO, faixaGravando: f, ...limitesDeY(tela.espaco) });
  return { x: ponto.x, y };
}

/** Os alvos de encaixe já desviados da faixa, para os marcadores do arrasto mostrarem onde o botão de fato pousa (a escolha continua sendo {lado, altura}). */
export const alvosComFaixa = (alvos: readonly Alvo[], tela: { espaco: EspacoLivre; faixaGravando: FaixaGravando | null }): Alvo[] => alvos.map((a) => ({ ...a, ...pontoComFaixa(a, tela) }));
