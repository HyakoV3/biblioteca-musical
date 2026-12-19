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

/** Uma escolha guardada: o hino (`h`, ver `chaveDoSolo`), a voz (`v`, índice) e o nome dela (`n`, para não valer se as vozes do hino mudarem) e o modo (`m`).
 * `a` diz se o atalho está LIGADO; com `a` falso (Desligado) a voz e o modo ficam só lembrados, para Destacar ou Omitir voltarem a eles depois de fechar o app. Sem `a` (versão antiga), vale como ligado. */
type Guardado = { h: string; v: number; n: string; m: ModoSolo; a?: boolean };

export const ehModoSolo = (x: unknown): x is ModoSolo => x === "frente" || x === "sem";

const ehGuardado = (x: unknown): x is Guardado => {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  return typeof o.h === "string" && typeof o.n === "string" && Number.isInteger(o.v) && (o.v as number) >= 0 && ehModoSolo(o.m) && (o.a === undefined || typeof o.a === "boolean");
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

const guardadoValido = (chave: string, nomes: readonly string[]) => {
  const g = lerTodos().find((x) => x.h === chave);
  return g && nomes[g.v] === g.n ? g : null;
};

/** O hino tem alguma escolha guardada (ligada ou desligada)? Sem memória, vale o padrão de "Minha voz" (`soloPadrao.ts`); com memória, só ela. */
export const temMemoria = (chave: string, nomes: readonly string[]): boolean => guardadoValido(chave, nomes) !== null;

/** O atalho LIGADO do hino `chave`, ou nulo. Não vale (e sai da lista na próxima gravação deste hino) se a voz não existe mais ou mudou de nome. */
export function lerSolo(chave: string, nomes: readonly string[]): Solo | null {
  const g = guardadoValido(chave, nomes);
  return g && g.a !== false ? { voz: g.v, modo: g.m } : null;
}

/** A voz e o modo lembrados do hino, ligado o atalho ou não (em "Desligado" ela segue lembrada), ou nulo. */
export function lerLembrada(chave: string, nomes: readonly string[]): Solo | null {
  const g = guardadoValido(chave, nomes);
  return g ? { voz: g.v, modo: g.m } : null;
}

/** Lembra a escolha do hino `chave` e o hino vai para o fim da lista (o excesso mais antigo sai). Com `solo` nulo (Desligado) o atalho é desligado, mas a voz e o modo que já estavam lembrados continuam guardados. */
export function gravarSolo(chave: string, { nomes, solo, lembrar }: { nomes: readonly string[]; solo: Solo | null; lembrar?: Solo | null }): void {
  const antes = guardadoValido(chave, nomes);
  const outros = lerTodos().filter((x) => x.h !== chave);
  const nome = solo ? nomes[solo.voz] : undefined;
  // Desligar um atalho que veio do PADRÃO (o hino ainda não tinha memória): `lembrar` é a voz que estava ligada, e o registro "desligado" impede o padrão de ligá-la de novo.
  const aDesligar: Guardado | null = antes ? { ...antes, a: false } : lembrar && nomes[lembrar.voz] !== undefined ? { h: chave, v: lembrar.voz, n: nomes[lembrar.voz], m: lembrar.modo, a: false } : null;
  const novo: Guardado | null = solo && nome !== undefined ? { h: chave, v: solo.voz, n: nome, m: solo.modo } : aDesligar;
  gravarJson(CHAVE_SOLO, (novo ? [...outros, novo] : outros).slice(-LIMITE_DE_HINOS));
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
