import { expect } from "vitest";
import { buscar, indexar, type ItemBusca } from "../src/lib/busca-hinos";

// Hinos FICTÍCIOS (o hinário real é conteúdo de terceiros e não entra no Git). Os números imitam o hinário: de 1 a 480.
export const h = (numero: number, titulo: string, extra: Partial<ItemBusca> = {}): ItemBusca => ({ numero, titulo, letra: [], ...extra });
export const ACERVO: ItemBusca[] = [
  h(1, "Louvor ao Cordeiro", { autoria: "Ana Maria Souza", tonalidade: "Mi♭ maior", letra: ["1. Cantemos ao Cordeiro", "Que nos amou primeiro"] }),
  h(2, "Aleluia, cantai", { tonalidade: "Sol maior", letra: ["1. Aleluia, cantai ao Senhor", "Só ele é digno"] }),
  h(10, "Prossegui em Cristo", { autoria: "Leila Naylor Morris", tonalidade: "Si♭ maior", letra: ["1. Prossegui vitoriosos em Cristo", "Ele em breve vai voltar"] }),
  h(11, "Paz na tempestade", { autoria: "João Dieners", tonalidade: "Ré♭ maior", letra: ["1. Na tempestade vem a paz", "Senhor, tu és o meu pastor"] }),
  h(12, "Fé que vence", { tonalidade: "Lá♭ maior", letra: ["1. A fé vence o mundo", "Ti louvamos, ó Pai"] }),
  h(21, "Ó que amor tão grande", { autoria: "Leila Naylor Morris", tonalidade: "Dó maior", letra: ["1. Ó que amor tão grande", "Sol do meu caminho"] }),
  h(100, "Cristo, rocha firme", { tonalidade: "Fá maior", letra: ["1. Cristo é a rocha firme", "Em ti confio, Senhor"] }),
  h(101, "Glória a Deus nos céus", { tonalidade: "Ré maior", letra: ["1. Glória a Deus nos céus", "Amém."] }),
  h(210, "Lá no céu", { tonalidade: "Lá maior", letra: ["1. Lá no céu há paz", "Lá me espera o Senhor"] }),
  h(30, "Rebanho do Senhor", { tonalidade: "Sol maior", letra: ["1. O Senhor cuida do rebanho"] }),
  h(40, "Deus é maior", { tonalidade: "Dó maior", letra: ["1. Deus é maior que tudo"] }),
  h(50, "Hino da vitória", { letra: ["1. Com Cristo venceremos"] }), // "cristo" só na letra
  h(480, "Tarde de domingo", { tonalidade: "Mi maior", letra: ["1. A tarde cai tranquila", "Assim é o dia do Senhor"] }),
];
export const ind = indexar(ACERVO);
export const nums = (consulta: string, op = {}) => buscar(ind, consulta, op).resultados.map((r) => r.item.numero);

type Achar = (consulta: string) => number[];
type Tabela = ReadonlyArray<readonly [string, number[]]>;
/** Cada consulta da tabela acha exatamente estes números, nesta ordem (`achar` é a busca; por padrão, a do acervo de apoio). */
export function expectConsultas(tabela: Tabela, achar: Achar = nums): void {
  for (const [consulta, esperado] of tabela) expect(achar(consulta), consulta).toEqual(esperado);
}

/** O destaque do resultado: onde casou, o trecho achado e o texto inteiro do campo (antes + achado + depois). */
export function expectDestaque(destaque: NonNullable<ReturnType<typeof buscar>["resultados"][number]["destaque"]>, esperado: { onde: string; achado: string; texto: string }): void {
  expect(destaque.onde).toBe(esperado.onde);
  expect(destaque.achado).toBe(esperado.achado);
  expect(destaque.antes + destaque.achado + destaque.depois).toBe(esperado.texto);
}
