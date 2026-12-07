// @ts-expect-error o projeto não instala @types/node (mesma solução de estilos.test.ts)
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

// O macOS e o Windows não separam maiúsculas de minúsculas: `Foo.svelte` e `foo.svelte.ts` viram o MESMO caminho para `import "./foo.svelte"`, e o build do iOS quebra (o do Linux não). Aqui
// nenhum componente `.svelte` pode ter o mesmo nome, sem contar a caixa, que um módulo `.svelte.ts` da mesma pasta.
describe("nomes de arquivo sem colisão entre componente e módulo .svelte.ts", () => {
  it("nenhum par difere só na maiúscula", () => {
    const nomes: string[] = readdirSync("src", { recursive: true, encoding: "utf8" });
    const modulos = new Map(nomes.filter((n) => n.endsWith(".svelte.ts")).map((n) => [n.slice(0, -3).toLowerCase(), n]));
    const colisoes = nomes.filter((n) => n.endsWith(".svelte") && modulos.has(n.toLowerCase())).map((n) => `${n} ↔ ${modulos.get(n.toLowerCase())}`);
    expect(colisoes).toEqual([]);
  });
});
