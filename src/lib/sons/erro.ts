// O erro de um pacote de sons (rede, zip, tamanho, conferência ou armazenamento), com um código que a tela traduz.

export type CodigoErro = "rede" | "zip" | "tamanho" | "faltando" | "integridade" | "armazenamento";

export class ErroPacote extends Error {
  constructor(
    public readonly codigo: CodigoErro,
    detalhe: string,
  ) {
    super(`${codigo}: ${detalhe}`);
    this.name = "ErroPacote";
  }
}
