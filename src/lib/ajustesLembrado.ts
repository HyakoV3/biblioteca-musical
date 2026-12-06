// O que a tela Ajustes lembra de quais cartões a pessoa deixou abertos (`prefs.ajustes`), com o jeito de acordeão: abrir um cartão fecha os outros.
import { salvarAjustes, type AjustesAbertos } from "./preferencias";

type Cartao = keyof AjustesAbertos;

/** Um aparelho que lembrava VÁRIOS cartões abertos (de antes do acordeão) fica só com o primeiro: Aparência, depois Idioma, depois Conteúdo. */
export function aplicarAcordeao(lembrado: AjustesAbertos): AjustesAbertos {
  if (lembrado.aparencia) lembrado.idioma = lembrado.conteudo = false;
  else if (lembrado.idioma) lembrado.conteudo = false;
  return lembrado;
}

function fecharTodos(lembrado: AjustesAbertos): void {
  for (const outro of Object.keys(lembrado) as Cartao[]) lembrado[outro] = false;
}

const lembrarCartaoDe = (lembrado: AjustesAbertos) => (cartao: Cartao, aberto: boolean) => {
  if (aberto) fecharTodos(lembrado);
  lembrado[cartao] = aberto;
  salvarAjustes(lembrado);
};

function esquecerTodos(lembrado: AjustesAbertos, aberto: boolean): void {
  if (!aberto) return;
  fecharTodos(lembrado);
  salvarAjustes(lembrado);
}

/**
 * Os dois ouvintes do `Cartao`. `lembrar(cartao)` grava só o que a PESSOA escolheu (e abrir um fecha os outros, porque o navegador os fecha sem passar por aqui).
 * `esquecerOsLembrados` serve aos cartões que NÃO são lembrados: abrir um deles apaga a lembrança de quem estava aberto; fechar não mexe em nada.
 */
export function ouvintesDoAcordeao(lembrado: AjustesAbertos) {
  const lembrarCartao = lembrarCartaoDe(lembrado);
  return {
    lembrar: (cartao: Cartao) => (aberto: boolean) => lembrarCartao(cartao, aberto),
    esquecerOsLembrados: (aberto: boolean) => esquecerTodos(lembrado, aberto),
  };
}
