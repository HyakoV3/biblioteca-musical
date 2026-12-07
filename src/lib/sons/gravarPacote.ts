// Grava os arquivos de um pacote de sons no Cache API (separado de `pacotes.svelte.ts`).
import * as armazenamento from "./armazenamento";
import { ErroPacote } from "./extrair";
import { sha256Hex } from "./sha256";

/** Grava um arquivo no Cache com o SHA-256 calculado dos bytes; devolve o nome (para a lista do que já foi gravado). */
async function gravarUm(nome: string, dados: Uint8Array): Promise<string> {
  await armazenamento.guardar(nome, { dados, sha256: await sha256Hex(dados) });
  return nome;
}

/** Grava os arquivos; se algum falhar, apaga os já gravados (não deixa um pacote pela metade) e falha com `ErroPacote("armazenamento")`. */
export async function gravarArquivos(arquivos: Map<string, Uint8Array>): Promise<void> {
  const gravados: string[] = [];
  try {
    for (const [nome, dados] of arquivos) gravados.push(await gravarUm(nome, dados));
  } catch (e) {
    await armazenamento.apagar(gravados).catch(() => undefined);
    throw new ErroPacote("armazenamento", String(e));
  }
}
