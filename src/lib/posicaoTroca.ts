// Onde o botão flutuante de troca rápida (I-49, fase 3) pode ficar: 6 posições de encaixe (2 lados x 3 alturas). Tudo puro (sem DOM, sem armazenamento) e em rem, para testar no Vitest.
// Quem mede a tela (px) converte para rem antes de chamar estas funções (ver `espacoLivre.ts`).
export const LADOS = ["esquerda", "direita"] as const;
export const ALTURAS = ["alta", "media", "baixa"] as const;
export type Lado = (typeof LADOS)[number];
export type Altura = (typeof ALTURAS)[number];
export type Posicao = { lado: Lado; altura: Altura };
/** Um ponto da tela, em rem (o canto de cima à esquerda do botão). */
export type Ponto = { x: number; y: number };
/** Uma posição de encaixe com o ponto onde o botão fica nela. */
export type Alvo = Posicao & Ponto;

/** O que ocupa a tela, em rem: o tamanho da janela e o quanto cada borda já está tomada (cabeçalho, barra de abas, miniplayer, trilho lateral, áreas seguras). */
export type EspacoLivre = { largura: number; altura: number; esquerda: number; direita: number; topo: number; baixo: number };

export const CHAVE_POSICAO = "troca.posicao";
export const POSICAO_PADRAO: Posicao = { lado: "direita", altura: "baixa" };
/** O lado do botão (alvo de toque mínimo, 2,75 rem) e a folga dele para tudo que o cerca. */
export const TAMANHO_BOTAO = 2.75;
export const FOLGA_BORDA = 0.75;
/** O cabeçalho das telas (título e ações) que a posição "alta" não pode cobrir, além da área segura de cima. */
export const CABECALHO_RESERVADO = 3.5;

/** Toque longo: o tempo parado sobre o botão para o gesto virar arrasto, e o quanto o dedo pode tremer (em rem) sem cancelar a espera. */
export const TOQUE_LONGO_MS = 450;
export const TOLERANCIA_TOQUE = 0.5;

const ehLado = (x: unknown): x is Lado => (LADOS as readonly unknown[]).includes(x);
const ehAltura = (x: unknown): x is Altura => (ALTURAS as readonly unknown[]).includes(x);

const ERRO_JSON = Symbol("json inválido");
function lerJsonOuNulo(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch {
    return ERRO_JSON;
  }
}

/** Valida o valor guardado (objeto, ou o JSON dele em texto): cada campo inválido ou ausente volta ao padrão (direita, baixa). */
export function normalizarPosicao(valor: unknown): Posicao {
  const v = typeof valor === "string" ? lerJsonOuNulo(valor) : valor;
  if (v === ERRO_JSON) return { ...POSICAO_PADRAO };
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return {
    lado: ehLado(o.lado) ? o.lado : POSICAO_PADRAO.lado,
    altura: ehAltura(o.altura) ? o.altura : POSICAO_PADRAO.altura,
  };
}

/** Os limites de cima e de baixo (y, em rem) em que o botão cabe no espaço livre. */
export const limitesDeY = (e: EspacoLivre): { minY: number; maxY: number } => {
  const minY = e.topo + FOLGA_BORDA;
  return { minY, maxY: Math.max(minY, e.altura - e.baixo - FOLGA_BORDA - TAMANHO_BOTAO) };
};

/** As 6 posições de encaixe para o espaço dado. As 3 alturas se distribuem entre o fim do cabeçalho e o começo das barras de baixo; se o espaço for pequeno demais, colapsam na mesma altura. */
export function posicoes(e: EspacoLivre): Alvo[] {
  const { minY, maxY } = limitesDeY(e);
  const esquerda = e.esquerda + FOLGA_BORDA;
  const direita = Math.max(esquerda, e.largura - e.direita - FOLGA_BORDA - TAMANHO_BOTAO);
  const ys: Record<Altura, number> = { alta: minY, media: (minY + maxY) / 2, baixa: maxY };
  const xs: Record<Lado, number> = { esquerda, direita };
  return LADOS.flatMap((lado) => ALTURAS.map((altura) => ({ lado, altura, x: xs[lado], y: ys[altura] })));
}

/** O ponto de encaixe de uma posição. */
export function pontoDa(p: Posicao, e: EspacoLivre): Ponto {
  const { x, y } = posicoes(e).find((a) => a.lado === p.lado && a.altura === p.altura) as Alvo;
  return { x, y };
}

/** O alvo mais próximo de um ponto (canto de cima à esquerda do botão). Empate: o primeiro da lista (esquerda antes de direita, alta antes de baixa). */
export function maisProxima(ponto: Ponto, alvos: readonly Alvo[]): Alvo {
  return alvos.reduce<Melhor>(passoMaisProxima(ponto), { a: alvos[0], d: Infinity }).a;
}

type Melhor = { a: Alvo; d: number };

/** O passo do `reduce` de `maisProxima`: um alvo com distância `NaN` nunca vence (só `<` troca o melhor). */
const passoMaisProxima =
  (ponto: Ponto) =>
  (m: Melhor, a: Alvo): Melhor => {
    const d = (a.x - ponto.x) ** 2 + (a.y - ponto.y) ** 2;
    return d < m.d ? { a, d } : m;
  };

export type FaseDoToque = "esperando" | "arrasto" | "cancelado";

/**
 * A regra do toque longo: com o dedo parado (movimento dentro da tolerância) vira arrasto ao completar o tempo; se o dedo andou além da tolerância antes disso,
 * é uma rolagem ou um gesto de outra coisa e a espera se cancela (o toque curto continua sendo um clique).
 */
export function faseDoToque(decorridoMs: number, deslocamentoRem: number): FaseDoToque {
  if (deslocamentoRem > TOLERANCIA_TOQUE && decorridoMs < TOQUE_LONGO_MS) return "cancelado";
  return decorridoMs >= TOQUE_LONGO_MS ? "arrasto" : "esperando";
}

export const mesmaPosicao = (a: Posicao, b: Posicao): boolean => a.lado === b.lado && a.altura === b.altura;
