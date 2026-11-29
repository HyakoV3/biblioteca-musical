/**
 * O nome acessível de uma opção do `Segmentado` (A11Y-003): CONTÉM o texto visível, para quem fala "toque em Desligado" achar o botão. O `aria` só acrescenta ("Desligado, até parar"),
 * a menos que já comece pelo rótulo ("10 segundos" para "10 s"). Sem `aria`, vale o texto visível (nenhum `aria-label`).
 */
export function nomeAcessivelDaOpcao(o: { rotulo: string; aria?: string }): string | undefined {
  if (!o.aria) return undefined;
  return o.aria.toLocaleLowerCase().startsWith(o.rotulo.toLocaleLowerCase()) ? o.aria : `${o.rotulo}, ${o.aria}`;
}

/** A alternativa textual da partitura (A11Y-009): o tom (já traduzido) e o andamento do hino, separados por vírgula. Vazia se o hino não tem nenhum dos dois. */
export function descreverPartitura(tom: string | null, andamento?: number | null): string {
  return [tom, andamento ? `${andamento} bpm` : null].filter(Boolean).join(", ");
}
