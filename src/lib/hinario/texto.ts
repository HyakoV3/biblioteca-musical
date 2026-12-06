import { ErroPacote } from "../sons/extrair";

const UTF8_ESTRITO = new TextDecoder("utf-8", { fatal: true });
const naoEUtf8 = (e: unknown): string => `o arquivo não é UTF-8: ${String(e)}`;

/**
 * Os bytes do arquivo conferido viram o texto do `hinario.json` (UTF-8, sem aceitar bytes inválidos) que o Rust valida e instala. Bytes que não são UTF-8 saem como
 * `ErroPacote("integridade")` (a tela o traduz), e não como o `TypeError` cru do navegador.
 */
export function textoDoHinario(bytes: Uint8Array): string {
  try {
    return UTF8_ESTRITO.decode(bytes);
  } catch (e) {
    throw new ErroPacote("integridade", naoEUtf8(e));
  }
}
