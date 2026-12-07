import { afterEach, beforeEach, expect, vi } from "vitest";
import { instalarArmazenamentoEmMemoria } from "./apoio-testes";

/** Põe um localStorage em memória antes de cada teste do bloco e o desfaz depois. `mem` é o do teste de agora (chave -> texto gravado). */
export function comArmazenamentoEmMemoria(): { readonly mem: Record<string, string> } {
  const estado = { mem: {} as Record<string, string> };
  beforeEach(() => {
    estado.mem = instalarArmazenamentoEmMemoria();
  });
  afterEach(() => vi.unstubAllGlobals());
  return estado;
}

/** Um localStorage que falha ao ler e ao gravar (armazenamento bloqueado ou indisponível). Quem chama desfaz com `vi.unstubAllGlobals()`. */
export function instalarArmazenamentoIndisponivel(mensagem = "sem armazenamento"): void {
  const falhar = () => {
    throw new Error(mensagem);
  };
  vi.stubGlobal("localStorage", { getItem: falhar, setItem: falhar });
}

type Booleano = { ler: () => boolean; salvar: (v: boolean) => void; padrao: boolean };

/** Uma preferência liga/desliga: vem no `padrao` e o que se salva vale na próxima leitura (nos dois sentidos). Pede o armazenamento em memória. */
export function expectBooleanoPersistido({ ler, salvar, padrao }: Booleano): void {
  expect(ler()).toBe(padrao);
  salvar(!padrao);
  expect(ler()).toBe(!padrao);
  salvar(padrao);
  expect(ler()).toBe(padrao);
}

/** Sem armazenamento (erro ao ler ou gravar): não quebra e vale o `padrao`. */
export function expectBooleanoSemArmazenamento({ ler, salvar, padrao }: Booleano): void {
  instalarArmazenamentoIndisponivel();
  expect(ler()).toBe(padrao);
  expect(() => salvar(!padrao)).not.toThrow();
}
