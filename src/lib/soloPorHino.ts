// I-67, "Só a minha voz": o atalho que põe uma voz à frente (as outras ficam baixas, não mudas) ou a tira, lembrado POR HINO no aparelho.
// É um estado à parte dos mudos e volumes do hino (`Config.solo`, aplicado em `efetivo()`): nunca vai para `prefs.vozes`, então o próximo hino não
// abre em solo, e desligar o atalho devolve o conjunto como estava. Toda leitura é validada; falha de armazenamento é tratada em `armazenamento.ts`
// (sem armazenamento, a escolha vale só nesta abertura, porque a `Config` do hino fica na memória até fechar o app).
import { gravarJson, lerJsonOu } from "./armazenamento";

/** `frente`: a voz no volume dela e as outras baixas; `sem`: a voz calada e as outras como estão (para cantar no lugar dela). */
export type ModoSolo = "frente" | "sem";
export type Solo = { voz: number; modo: ModoSolo };

/** O quanto as outras vozes ficam no modo "à frente" (25% do volume delas). Acertar de ouvido: o compressor do fim da cadeia sobe um pouco o que ficou baixo. */
export const GANHO_DAS_OUTRAS = 0.25;
/** Quantos hinos, no máximo, guardam a escolha (os mais antigos saem primeiro). Com ~60 bytes cada, 200 hinos são uns 12 KB. */
export const LIMITE_DE_HINOS = 200;
export const CHAVE_SOLO = "prefs.solo-por-hino";

/** Uma escolha guardada: o hino (`h`, ver `chaveDoSolo`), a voz (`v`, índice) e o nome dela (`n`, para não valer se as vozes do hino mudarem) e o modo (`m`). */
type Guardado = { h: string; v: number; n: string; m: ModoSolo };

export const ehModoSolo = (x: unknown): x is ModoSolo => x === "frente" || x === "sem";

const ehGuardado = (x: unknown): x is Guardado => {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  return typeof o.h === "string" && typeof o.n === "string" && Number.isInteger(o.v) && (o.v as number) >= 0 && ehModoSolo(o.m);
};

/** A lista guardada, só com o que vale, sem hino repetido (fica a escolha mais nova) e com no máximo `LIMITE_DE_HINOS`, da mais antiga para a mais nova. */
export function normalizarSolos(bruto: unknown): Guardado[] {
  const validos = Array.isArray(bruto) ? bruto.filter(ehGuardado) : [];
  const ultimos = validos.filter((g, i) => !validos.slice(i + 1).some((d) => d.h === g.h));
  return ultimos.slice(-LIMITE_DE_HINOS);
}

/** A chave de um hino: o hinário (o de exemplo e o instalado podem repetir números) e o número. */
export const chaveDoSolo = (idDoHinario: string | undefined, numero: number) => `${idDoHinario ?? ""}#${numero}`;

const lerTodos = () => lerJsonOu(CHAVE_SOLO, normalizarSolos, () => []);

/** A escolha lembrada do hino `chave`, ou nula. Não vale (e sai da lista na próxima gravação deste hino) se a voz não existe mais ou mudou de nome. */
export function lerSolo(chave: string, nomes: readonly string[]): Solo | null {
  const g = lerTodos().find((x) => x.h === chave);
  return g && nomes[g.v] === g.n ? { voz: g.v, modo: g.m } : null;
}

/** Lembra (ou, com `solo` nulo, esquece) a escolha do hino `chave`; o hino vai para o fim da lista, e o excesso mais antigo sai. */
export function gravarSolo(chave: string, { nomes, solo }: { nomes: readonly string[]; solo: Solo | null }): void {
  const outros = lerTodos().filter((x) => x.h !== chave);
  const nome = solo ? nomes[solo.voz] : undefined;
  const novos = solo && nome !== undefined ? [...outros, { h: chave, v: solo.voz, n: nome, m: solo.modo }] : outros;
  gravarJson(CHAVE_SOLO, novos.slice(-LIMITE_DE_HINOS));
}

/** A voz `i` fica calada com o atalho? A voz tirada ("sem") sim; a voz à frente toca mesmo desligada no cartão Vozes; as outras ficam como estão (`muda`). */
export function mudaComSolo(solo: Solo | null | undefined, { i, muda }: { i: number; muda: boolean }): boolean {
  return solo?.voz === i ? solo.modo === "sem" : muda;
}

/** O ganho da voz `i` com o atalho, a partir do volume e do silenciar dela no cartão Vozes: no modo "à frente", as outras vozes ficam em `GANHO_DAS_OUTRAS`. */
export function ganhoComSolo(solo: Solo | null | undefined, voz: { i: number; muda: boolean; volume: number }): number {
  if (mudaComSolo(solo, voz)) return 0;
  return solo?.modo === "frente" && solo.voz !== voz.i ? voz.volume * GANHO_DAS_OUTRAS : voz.volume;
}

/** O que um toque na voz `voz` faz: se ela já é a escolhida, volta ao conjunto (nulo); senão, passa a ser ela, no modo `modo`. */
export const soloAposToque = (atual: Solo | null | undefined, { voz, modo }: Solo): Solo | null => (atual?.voz === voz ? null : { voz, modo });
