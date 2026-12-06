// Créditos e licenças de terceiros mostrados em Ajustes ("Créditos e licenças"). A fonte de cada dado está em
// docs/licencas-de-terceiros.md. Nomes, autoria e textos de licença ficam no original; só a descrição do uso é traduzida
// (chave `licencas.uso.<id>`).
import { TEXTO_APACHE_2, TEXTO_BSD_3, TEXTO_GENERALUSER, TEXTO_MIT, TEXTO_OFL } from "./licencas-textos";
import type { Credito, TipoTexto } from "./licencas-creditos";

export { CREDITOS, type Credito, type TipoTexto } from "./licencas-creditos";

/** O crédito não tem licença (só "direitos reservados")? Aí o rótulo e o botão não podem prometer um texto de licença: a tela usa `creditos.reservado` e `creditos.ver_direitos`. */
export function semLicenca(c: Credito): boolean {
  return c.textos.length > 0 && c.textos.every((x) => x.tipo === "reservado");
}

/** O crédito é de domínio público? Aí o rótulo usa `creditos.dominio` (traduzido) e o botão abre os dados da edição, não um texto de licença. */
export function dominioPublico(c: Credito): boolean {
  return c.textos.length > 0 && c.textos.every((x) => x.tipo === "dominio");
}

/** Como cada tipo vira texto: recebe a linha de direitos (vazia quando não há). Um tipo novo entra aqui, sem mexer em `textoDaLicenca`. */
const MONTAR_TEXTO: Record<TipoTexto, (direitos: string) => string> = {
  mit: (direitos) => `MIT License\n\n${direitos}\n\n${TEXTO_MIT}`,
  bsd3: (direitos) => `${direitos}\n\n${TEXTO_BSD_3}`,
  apache2: () => TEXTO_APACHE_2,
  generaluser: () => TEXTO_GENERALUSER,
  ofl: (direitos) => `${direitos}\n\n${TEXTO_OFL}`,
  reservado: (direitos) => direitos,
  dominio: (direitos) => direitos,
};

/** O texto de uma licença para um crédito (com a linha de direitos autorais, quando há). */
export function textoDaLicenca(t: Credito["textos"][number]): string {
  return MONTAR_TEXTO[t.tipo](t.direitos ?? "");
}
