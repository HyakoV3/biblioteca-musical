// A qualidade do som do hino (I-69; antes, o "modo leve" de dois estados, LEVE-08): 4 níveis que trocam o peso do som por timbre. O nome do arquivo ficou (`modoLeve`) para não mexer em quem importa.
//
// O que um nível muda (só no som do HINO, o `Sintetizador`): a taxa do contexto de áudio, no máximo `limite` vozes com instrumento gravado (as outras tocam na síntese equivalente) e, no modo
// Automático da rota, o `latencyHint: "playback"` (buffer alto; uma escolha explícita da pessoa para a rota continua valendo). O gravador (48 kHz), o afinador, o metrônomo NÃO mudam. A taxa
// reduz também a MEMÓRIA (o `decodeAudioData` reamostra para a taxa do contexto); o limite de vozes é alavanca de MEMÓRIA/decodificação (menos amostras baixadas e decodificadas), não de CPU.
//
// OS NÚMEROS ABAIXO SÃO PALPITES, A CONFERIR DE OUVIDO e no Redmi 12C (`docs/medicoes-redmi-12c.md`): taxas, limites de vozes e até o Leve como padrão para todos ainda NÃO foram medidos.
//
// A preferência fica no aparelho (localStorage), guarda só ESCOLHAS EXPLÍCITAS (o padrão nunca é gravado na leitura) e é SEMPRE validada ao ler; uma falha de armazenamento é ignorada
// (a escolha vale na sessão, em memória).

/** A chave da preferência de hoje (`prefs.qualidade-som`). */
export const CHAVE_QUALIDADE_SOM = "prefs.qualidade-som";
/** A chave do modo leve de antes (só lida, para migrar; nunca apagada, para a migração poder rodar de novo sem efeito colateral). */
export const CHAVE_MODO_LEVE = "prefs.modo-leve";

export const NIVEIS_IDS = ["levissimo", "leve", "medio", "alto"] as const;
export type Nivel = (typeof NIVEIS_IDS)[number];

/** O que um nível pede. `taxa` ausente: a do aparelho (NÃO se força 48 kHz). `limite` ausente: sem limite de vozes gravadas. `hint`: o `latencyHint` no Automático; ausente: nenhum. */
export type DadosDoNivel = { taxa?: number; limite?: number; hint?: "playback" };

/** A tabela única dos níveis (palpites a conferir de ouvido). 32 kHz não divide 48 kHz: é convenção. Médio com 3 vozes porque 4 já seria sem limite (os hinos têm 4 vozes). */
export const NIVEIS: Record<Nivel, DadosDoNivel> = {
  levissimo: { taxa: 16000, limite: 0, hint: "playback" }, // tudo sintetizado: nem baixa instrumento gravado; 16 kHz corta o brilho acima de 8 kHz
  leve: { taxa: 24000, limite: 2, hint: "playback" },
  medio: { taxa: 32000, limite: 3, hint: "playback" },
  alto: {}, // taxa do aparelho, sem limite, sem o hint: o comportamento de antes do modo leve
};

/** O nível de quem nunca escolheu: o ÚNICO lugar a mudar para reverter o padrão. */
export const NIVEL_PADRAO: Nivel = "leve";

/** Até quantos GB de RAM o aparelho ganha a sugestão do Levíssimo (o `deviceMemory` é arredondado e chega a no máximo 8). */
export const RAM_SUGESTAO_GB = 2;
/** Na migração, quem desligou o modo leve com mais de tanta RAM (ou com RAM desconhecida) vira Alto; com menos, volta ao padrão. */
export const RAM_MIGRACAO_GB = 4;

/** `nivel`: a escolha EXPLÍCITA da pessoa (ausente: nunca escolheu, vale o padrão); `dispensado`: ela já respondeu à sugestão ("Agora não" ou escolheu), que não volta. */
export type Pref = { nivel?: Nivel; dispensado: boolean };

const semEscolha = (): Pref => ({ dispensado: false });

const ehNivel = (v: unknown): v is Nivel => typeof v === "string" && (NIVEIS_IDS as readonly string[]).includes(v);
const objeto = (o: unknown): Record<string, unknown> | null => (o && typeof o === "object" && !Array.isArray(o) ? (o as Record<string, unknown>) : null);

/** O JSON do texto como objeto simples, ou `null` (JSON ruim, ou outra coisa que não um objeto). */
function lerObjeto(texto: string): Record<string, unknown> | null {
  try {
    return objeto(JSON.parse(texto));
  } catch {
    return null;
  }
}

/** Valida a chave nova; qualquer lixo (JSON ruim, objeto errado, nível desconhecido, `dispensado` que não é booleano) vira `null`. */
function validar(texto: string): Pref | null {
  const o = lerObjeto(texto);
  if (!o || (o.nivel !== undefined && !ehNivel(o.nivel)) || (o.dispensado !== undefined && typeof o.dispensado !== "boolean")) return null;
  const dispensado = o.dispensado === true;
  return ehNivel(o.nivel) ? { nivel: o.nivel, dispensado } : { dispensado };
}

/**
 * Traduz a preferência antiga (`{ ligado, dispensado }`) para a nova. PURA e idempotente: não grava nada.
 * - `ligado: true` vira Leve (o que a pessoa tinha: 24 kHz e 2 vozes).
 * - `ligado: false` com `dispensado: true` é AMBÍGUO (desligou o interruptor OU disse "Agora não" à sugestão): vira Alto SÓ se a RAM é desconhecida ou maior que `RAM_MIGRACAO_GB`
 *   (ali, o som cheio era o que o aparelho aguentava); com RAM baixa fica sem escolha (padrão), mantendo o `dispensado`.
 * - sem nada, ou lixo: padrão.
 */
export function migrarPrefAntiga({ texto, memoria }: { texto: string | null; memoria: number | null }): Pref {
  const o = texto === null ? null : lerObjeto(texto);
  if (!o) return semEscolha();
  if (o.ligado === true) return { nivel: "leve", dispensado: true };
  if (o.dispensado !== true) return semEscolha();
  return memoria === null || memoria > RAM_MIGRACAO_GB ? { nivel: "alto", dispensado: true } : { dispensado: true };
}

/** A escolha da sessão quando o armazenamento recusa (cheio ou indisponível): vale até fechar o app, como as outras preferências, e a tela e o som seguem de acordo. */
let emMemoria: Pref | null = null;

/**
 * A preferência. Ordem: a da sessão em memória, a chave nova válida, a chave antiga (migrada), o padrão. Chave nova com lixo cai no PADRÃO, mesmo com a antiga presente (a antiga é de antes de uma
 * escolha que a pessoa já fez; reaproveitá-la desfaria a escolha). Se ler o armazenamento lança erro, vale o padrão (Leve): MUDANÇA de comportamento, antes o modo ficava desligado.
 */
export function lerPref(): Pref {
  if (emMemoria) return emMemoria;
  try {
    return lerDoArmazenamento();
  } catch {
    return semEscolha();
  }
}

/** A chave nova (válida, ou o padrão se tem lixo) ou, sem ela, a antiga migrada. Lança se o armazenamento lança. */
function lerDoArmazenamento(): Pref {
  const nova = localStorage.getItem(CHAVE_QUALIDADE_SOM);
  if (nova !== null) return validar(nova) ?? semEscolha();
  return migrarPrefAntiga({ texto: localStorage.getItem(CHAVE_MODO_LEVE), memoria: memoriaDoAparelho() });
}

function salvar(p: Pref): void {
  try {
    localStorage.setItem(CHAVE_QUALIDADE_SOM, JSON.stringify(p));
    emMemoria = null;
  } catch {
    emMemoria = p; // fora da sessão, a escolha se perde e volta o que valia antes (a antiga migrada ou o padrão)
  }
}

/** O nível que vale agora: a escolha da pessoa ou o padrão. Lido a cada agendamento (`tocar`), então vale a partir do próximo. */
export const nivelAtual = (): Nivel => lerPref().nivel ?? NIVEL_PADRAO;

/** Escolhe o nível. Escolher também encerra a sugestão (a pessoa já decidiu). */
export function definirNivel(nivel: Nivel): void {
  salvar({ nivel, dispensado: true });
}

/** "Agora não": a sugestão não volta. O nível (ou a falta dele) continua como estava. */
export function dispensarSugestao(): void {
  salvar({ ...lerPref(), dispensado: true });
}

/** A RAM que o WebView informa, em GB, ou `null` se não informa (ou informa lixo). */
export function memoriaDoAparelho(): number | null {
  const m = (globalThis.navigator as { deviceMemory?: unknown } | undefined)?.deviceMemory;
  return typeof m === "number" && Number.isFinite(m) && m > 0 ? m : null;
}

/** A sugestão (Levíssimo) aparece só com a RAM conhecida e até `RAM_SUGESTAO_GB`, sem nível escolhido e sem ter sido dispensada. Acima disso o padrão (Leve) já basta. */
export function deveSugerir({ memoria, pref }: { memoria: number | null; pref: Pref }): boolean {
  return memoria !== null && memoria <= RAM_SUGESTAO_GB && pref.nivel === undefined && !pref.dispensado;
}
