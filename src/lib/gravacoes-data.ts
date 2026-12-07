// A data de uma gravação como a lista mostra (a ordem de dia e mês segue o idioma).

/** "17/11 10:46" (dia e mês na ordem do idioma, mais hora e minuto); com `comAno`, "17/11/2025 10:46". */
export function formatarData(criadaEm: number, { idioma, comAno = false }: { idioma: string; comAno?: boolean }): string {
  if (!Number.isFinite(criadaEm)) return "";
  const opcoes: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false };
  if (comAno) opcoes.year = "numeric";
  return new Intl.DateTimeFormat(idioma, opcoes).format(new Date(criadaEm));
}
