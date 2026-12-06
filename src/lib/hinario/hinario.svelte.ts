// Estado do download do hinário (o texto e a música dos hinos, em um `hinario.json`): o andamento e o erro. O que está INSTALADO vem do Rust
// (`biblioteca.pacote`). Usado pela tela Ajustes (cartão Conteúdo) e pelo aviso do primeiro acesso, no mesmo molde das partituras.
import { biblioteca } from "../biblioteca.svelte";
import { criarImportacao } from "../importacao.svelte";
import { hinarioQueVale } from "../indice/indice";
import { indice } from "../indice/indice.svelte";
import { instalando } from "../instalando.svelte";
import { desatualizado } from "../partituras/versoes.svelte";
import { reproducao } from "../reproducao.svelte";
import { MANIFESTO_HINARIO } from "./manifesto";
import { textoDoHinario } from "./texto";
import { versaoDoHinario } from "./versao.svelte";

/** O hinário que vale agora: o do índice remoto (I-25) ou o do manifesto do app. */
const vigente = () => hinarioQueVale(MANIFESTO_HINARIO, indice.atual);
const importacao = criarImportacao(vigente);

/** Há hinário instalado de uma versão diferente da publicada? Sem registro (instalado antes de o app guardar a versão), vale que é o do manifesto do app. */
const temHinarioMaisNovo = (): boolean => {
  const pacote = vigente();
  return !!pacote && biblioteca.pacote?.exemplo === false && desatualizado(versaoDoHinario.atual ?? MANIFESTO_HINARIO.pacote?.sha256, pacote.sha256);
};

async function baixar() {
  const pacote = vigente();
  if (!pacote || !pacote.url) return;
  // Um escritor do conteúdo por vez (outro download, ou o hinário já em curso): ver `instalando.svelte.ts`.
  if (instalando.ocupado) return;
  const instalado = await importacao.baixar(pacote, async (bytes) => {
    const novo = await biblioteca.importar(textoDoHinario(bytes));
    reproducao.limpar(); // o conteúdo mudou: para o som e esquece os ajustes dos hinos antigos (como no "Importar" de arquivo)
    return novo;
  });
  if (instalado) versaoDoHinario.gravar(pacote.sha256);
}

async function remover() {
  await importacao.remover(async () => {
    await biblioteca.remover();
    reproducao.limpar();
  });
  if (importacao.andamento.fase !== "erro") versaoDoHinario.limpar();
}

export const hinario = importacao.publico({
  baixar,
  remover,
  /** Há versão mais nova do hinário instalado (o botão "Atualizar")? */
  get desatualizado() {
    return temHinarioMaisNovo();
  },
});
