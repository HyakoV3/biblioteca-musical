// Os erros do gravador que a tela distingue pelo nome (`NotSupportedError` e `AbortError`).

/** O aparelho ou o navegador não sabe gravar. */
export const gravacaoSemSuporte = (): DOMException => new DOMException("sem gravação", "NotSupportedError");

/** `soltar` aconteceu enquanto o filtro carregava: o início da gravação foi cancelado. */
export const gravacaoCancelada = (): DOMException => new DOMException("cancelado", "AbortError");
