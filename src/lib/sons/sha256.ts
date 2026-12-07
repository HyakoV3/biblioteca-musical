// O SHA-256 em hexadecimal, usado para conferir o que se baixa e o que está guardado.

export async function sha256Hex(dados: Uint8Array): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", dados as BufferSource);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
