import { expect, it } from "vitest";
import { expectEscalaDoPasso, expectEscalas, expectLimitador } from "./apoio-testes";

type Familia = {
  escalas: readonly number[];
  primeira: number;
  ultima: number;
  padrao: number;
  /** O último passo válido. */
  ultimo: number;
  limitar: (v: unknown) => number;
  escalaDo: (v: number) => number;
  /** Os títulos dos três testes, na ordem: as escalas, o limitador, a escala do passo. */
  titulos: readonly [string, string, string];
  /** O que mais vale conferir sobre as escalas desta família (roda no primeiro teste). */
  alem?: () => void;
  /** O que mais vale conferir sobre a escala de um passo (roda no terceiro teste). */
  alemDoPasso?: () => void;
};

/** Os três testes de uma família de escalas (tamanho da letra, zoom da partitura): as pontas e o padrão, o limitador de passo e a escala de cada passo. */
export function testarFamiliaDeEscalas(f: Familia): void {
  const { escalas, primeira, ultima, padrao } = f;
  it(f.titulos[0], () => {
    expectEscalas({ escalas, primeira, ultima, padrao });
    f.alem?.();
  });
  it(f.titulos[1], () => {
    expectLimitador({ limitar: f.limitar, padrao, ultimo: f.ultimo });
  });
  it(f.titulos[2], () => {
    expectEscalaDoPasso({ escalaDo: f.escalaDo, primeira, ultima, padrao });
    f.alemDoPasso?.();
  });
}
