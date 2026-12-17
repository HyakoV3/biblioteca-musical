// A folga da luz da ligadura (I-12 / I-26): contas puras, sem DOM, de quanto o recorte e o ponto crescem em cada zoom.

/** Folga do recorte e raio do ponto (em unidades do desenho) para uma escala da tela (pixels por unidade) e um `rem` em pixels. Pura: o que o zoom muda. */
export function medidasDaLuz(caixa: { x: number; y: number; width: number; height: number }, escala: number, rem: number) {
  const folga = (rem * 0.3 + 2) / escala;
  return { folga, largura: caixa.width + folga * 2, x: caixa.x - folga, y: caixa.y - folga * 2, altura: caixa.height + folga * 4, raio: (rem * 0.35) / escala };
}
