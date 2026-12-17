import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

// Testes automatizados da lógica do app (módulos em src/lib, sem tela). Rodar: npm test
// O teste de ponta a ponta do karaokê, que usa um Chrome de verdade, fica à parte: npm run test:e2e
// O plugin do Svelte compila as runes ($state, $derived) dos módulos `.svelte.ts`: sem ele, o store de reprodução não carrega no Vitest.
// Testes de COMPONENTE (`tests/componentes/*.svelte.test.ts`): montam o `.svelte` com `mount` do Svelte 5 num DOM do jsdom, escolhido POR ARQUIVO
// (`// @vitest-environment jsdom`; os demais ficam em Node). A condição "browser" faz o Svelte resolver o runtime de cliente (com `mount` e efeitos), não o de servidor.
export default defineConfig({
  plugins: [svelte()],
  resolve: { conditions: ["browser"] },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
