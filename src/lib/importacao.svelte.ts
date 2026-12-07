// Miolo comum dos estados de "baixar pacote" (hinário e partituras): o andamento (fase, progresso, erro) e o ciclo de instalar/remover.
// Cada loja cria o seu com `criarImportacao()` e mantém só o que é dela (manifesto, o que fazer ao instalar, as recusadas...).
import { instalando } from "./instalando.svelte";
import { baixarEInstalar, erroDoPacote, extrairDaPastaReal, type Andamento, type Dependencias, type Fase } from "./partituras/baixar";
import type { PacotePartituras } from "./partituras/tipos";
import { baixarZip } from "./sons/baixar";
import { sha256Hex } from "./sons/extrair";

const OCIOSO: Andamento = { fase: "ocioso", progresso: 0, erro: null };

type Definir = (novo: Andamento) => void;

const andamentoDe = (fase: Andamento["fase"], progresso: number): Andamento => ({ fase, progresso, erro: null });
const erroBruto = (e: unknown): Andamento["erro"] => ({ bruto: String(e) });
const andamentoComErro = (erro: Andamento["erro"]): Andamento => ({ fase: "erro", progresso: 0, erro });

/** Baixa e instala com a trava `instalando`, relatando cada fase por `definir`. Devolve o que `instalar` devolveu, ou `undefined` se falhou. */
async function executar<T>(definir: Definir, { pacote, instalar }: { pacote: PacotePartituras; instalar: Dependencias<T>["instalar"] }): Promise<T | undefined> {
  const dep = { baixar: (url: string, estimativa: number, aoProgredir: (fracao: number) => void) => baixarZip({ url, estimativa }, { aoProgredir }), sha256: sha256Hex, extrairDaPasta: extrairDaPastaReal, instalar };
  const aoMudar = (fase: Fase, progresso: number) => definir(andamentoDe(fase, progresso));
  const execucao = { dep, aoMudar };
  try {
    const r = await baixarEInstalar(pacote, execucao);
    definir(OCIOSO);
    return r;
  } catch (e) {
    definir(andamentoComErro(erroDoPacote(e)));
    return undefined;
  }
}

/** Roda a remoção: fica ocioso se der certo; se falhar, guarda o texto bruto do erro. */
async function remover(definir: Definir, remocao: () => Promise<unknown>) {
  try {
    await remocao();
    definir(OCIOSO);
  } catch (e) {
    definir(andamentoComErro(erroBruto(e)));
  }
}

/** Baixa e instala com a trava `instalando`; `aoComecar` roda logo após a trava, antes da primeira fase. */
async function baixar<T>(definir: Definir, { pacote, instalar, aoComecar }: { pacote: PacotePartituras; instalar: Dependencias<T>["instalar"]; aoComecar?: () => void }) {
  instalando.ocupar();
  try {
    aoComecar?.();
    definir(andamentoDe("baixando", 0));
    return await executar(definir, { pacote, instalar });
  } finally {
    instalando.liberar();
  }
}

type Pacote = PacotePartituras | null;
/** O pacote vigente: fixo (o do manifesto) ou lido a cada uso (o do manifesto ou o do índice remoto, I-25). */
type FontePacote = Pacote | (() => Pacote);
const vigente = (f: FontePacote): Pacote => (typeof f === "function" ? f() : f);

/** O que é igual nas duas lojas: há pacote publicado, tamanho e andamento (getters, lidos a cada uso). */
type BasePublica = { readonly disponivel: boolean; readonly bytes: number; readonly andamento: Andamento };

const haPacote = (p: Pacote): boolean => p !== null && p.url !== "";

/** O descritor de um getter público (enumerável e configurável, como o de um getter de objeto literal). */
const getter = (get: () => unknown): PropertyDescriptor => ({ enumerable: true, configurable: true, get });

function publico<E extends object>(pacote: FontePacote, ler: () => Andamento, extra: E) {
  const base = Object.defineProperties(
    {},
    {
      /** Há um pacote publicado (manifesto com endereço)? Sem ele, o botão Baixar não aparece. */
      disponivel: getter(() => haPacote(vigente(pacote))),
      /** Tamanho do arquivo, em bytes (0 sem pacote). */
      bytes: getter(() => vigente(pacote)?.bytes ?? 0),
      andamento: getter(ler),
    },
  ) as BasePublica;
  return Object.defineProperties(base, Object.getOwnPropertyDescriptors(extra)) as BasePublica & E;
}

/** Baixa e instala o pacote (só `instalar` é de quem chama). Devolve o que `instalar` devolveu, ou `undefined` se falhou (o erro fica no andamento). */
const baixarCom = (definir: Definir) => <T>(p: PacotePartituras, instalar: Dependencias<T>["instalar"], aoComecar?: () => void) => baixar(definir, { pacote: p, instalar, aoComecar });

export function criarImportacao(pacote: FontePacote) {
  let andamento = $state<Andamento>(OCIOSO);
  const definir: Definir = (novo) => (andamento = novo);

  const api = {
    baixar: baixarCom(definir),
    remover: (remocao: () => Promise<unknown>) => remover(definir, remocao),
    /** O objeto público da loja: o que é igual nas duas (há pacote publicado? tamanho, andamento) mais o que é dela (`extra`, getters preservados). */
    publico: <E extends object>(extra: E) => publico(pacote, () => andamento, extra),
  };
  return Object.defineProperty(api, "andamento", getter(() => andamento)) as typeof api & { readonly andamento: Andamento };
}
