// Qual versão (SHA-256 do zip) de cada pacote de partituras foi instalada neste aparelho. Serve para avisar, em Ajustes, que o pacote do manifesto do app
// (o mais novo que o app conhece) é outro: "Atualização disponível". Fica em localStorage, no mesmo molde da escolha do tom; sem armazenamento, nada é
// lembrado e todo tom instalado conta como desatualizado (a atualização é opcional, o pacote antigo segue funcionando).
import { ehTom, type Tom } from "./tipos";

export const CHAVE_VERSOES = "partituras.versoes";

type Versoes = Partial<Record<Tom, string>>;

const lerGuardado = (): string | null => (typeof localStorage === "undefined" ? null : localStorage.getItem(CHAVE_VERSOES));

function ler(): Versoes {
  let lidas: Versoes = {};
  try {
    const bruto: unknown = JSON.parse(lerGuardado() ?? "{}");
    if (typeof bruto === "object" && bruto !== null) lidas = Object.fromEntries(Object.entries(bruto).filter(([tom, sha]) => ehTom(tom) && typeof sha === "string"));
  } catch {
    /* sem armazenamento ou JSON inválido: nada instalado registrado */
  }
  return lidas;
}

let atuais = $state<Versoes>(ler());

function guardar(novas: Versoes) {
  atuais = novas;
  try {
    localStorage.setItem(CHAVE_VERSOES, JSON.stringify(novas));
  } catch {
    // sem armazenamento: vale só nesta abertura
  }
}

/** O pacote instalado ficou para trás do publicado? Sem registro (instalado antes de o app guardar a versão) conta como desatualizado. */
export const desatualizado = (instalada: string | undefined, publicada: string): boolean => (instalada ?? "") !== publicada.toLowerCase();

export const versoes = {
  /** O SHA-256 do pacote instalado deste tom, ou `undefined` se não há registro. */
  de: (tom: Tom): string | undefined => atuais[tom],
  gravar(tom: Tom, sha256: string) {
    guardar({ ...atuais, [tom]: sha256.toLowerCase() });
  },
  limpar(tom: Tom) {
    const novas = { ...atuais };
    delete novas[tom];
    guardar(novas);
  },
};
