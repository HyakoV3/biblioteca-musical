// Leitura e gravação das preferências guardadas no aparelho (localStorage), num lugar só.
// Toda falha de armazenamento (sem localStorage, cota cheia, modo privado) é tratada aqui do mesmo jeito: ao ler vale o padrão, ao gravar a
// preferência só vale nesta abertura. Sem localStorage, o acesso lança ReferenceError, que cai no mesmo `catch`.

/** O texto guardado em `chave`, se `vale` aceitar; sem armazenamento, sem nada guardado ou com valor que não vale, devolve `padrao`. */
export function lerTexto<T extends string, P = T>(chave: string, vale: (x: unknown) => x is T, padrao: P): T | P {
  try {
    const salvo = localStorage.getItem(chave);
    if (vale(salvo)) return salvo;
  } catch {
    /* sem armazenamento: fica o padrão */
  }
  return padrao;
}

/** O JSON guardado em `chave`, ou `null` se não há nada; LANÇA se o JSON for inválido ou o armazenamento falhar (quem chama decide o padrão). */
export function lerJson(chave: string): unknown {
  const bruto = localStorage.getItem(chave);
  return bruto ? JSON.parse(bruto) : null;
}

/** O JSON guardado em `chave` passado por `normalizar`; se o armazenamento falhar ou o JSON for inválido, `padrao()`. */
export function lerJsonOu<T>(chave: string, normalizar: (bruto: unknown) => T, padrao: () => T): T {
  try {
    return normalizar(lerJson(chave));
  } catch {
    return padrao();
  }
}

/** Grava o texto em `chave` (`null` apaga a chave); se não der, a preferência só vale nesta abertura. */
export function gravarTexto(chave: string, valor: string | null): void {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, valor);
  } catch {
    /* sem armazenamento: o app segue com o que tem na memória */
  }
}

/** Grava `valor` em JSON em `chave`; se não der, a preferência só vale nesta abertura. */
export function gravarJson(chave: string, valor: unknown): void {
  gravarTexto(chave, JSON.stringify(valor));
}
