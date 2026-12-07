// As sessões de gravação (AND-002): o registro que abre, os pedaços que chegam e a recuperação do que ficou aberto se o app caiu.

import type { ContextoGravacao } from "./contexto";
import type { FiltroDeRuido } from "./filtroDeRuido";
import { pedido, transacao } from "./gravacoes-banco";
import { ConsultasDasGravacoes } from "./gravacoes-consultas";
import { camposOpcionais, faixaDaSessao, guardarArquivo, metaRecuperada, novoId, removerSessao } from "./gravacoes-registros";
import type { MetaGravacao, SessaoAberta } from "./gravacoes-registros";

export class SessoesDasGravacoes extends ConsultasDasGravacoes {
  /** Abre uma sessão de gravação (AND-002): daqui em diante os pedaços entram por `guardarPedaco`. Devolve o id da sessão. */
  async abrirSessao(tipo: string, { contexto, filtro }: { contexto?: ContextoGravacao | null; filtro?: FiltroDeRuido } = {}): Promise<string> {
    const banco = await this.banco();
    const sessao: SessaoAberta = { id: novoId(), criadaEm: Date.now(), tipo, ...camposOpcionais(contexto, filtro) };
    await transacao({ banco, lojas: ["sessoes"], modo: "readwrite" }, (t) => {
      t.objectStore("sessoes").put(sessao);
    });
    return sessao.id;
  }

  /** Guarda o pedaço `indice` de uma sessão aberta (como bytes, pelo mesmo motivo de `salvar`). Pedaço para uma sessão já encerrada é ignorado. */
  async guardarPedaco(sessao: string, { indice, pedaco }: { indice: number; pedaco: Blob }): Promise<void> {
    const dados = await pedaco.arrayBuffer();
    if (this.encerradas.has(sessao)) return;
    const banco = await this.banco();
    if (this.encerradas.has(sessao)) return; // conferido de novo: a espera pelo banco pode ter passado do fechamento
    const registro = { dados };
    await transacao({ banco, lojas: ["pedacos"], modo: "readwrite" }, (t) => {
      t.objectStore("pedacos").put(registro, [sessao, indice]);
    });
  }

  /** Encerra uma sessão sem fazer dela uma gravação (a gravação inteira já foi guardada pelo caminho normal): apaga os pedaços e o registro. */
  async descartarSessao(sessao: string): Promise<void> {
    this.encerradas.add(sessao);
    const banco = await this.banco();
    await transacao({ banco, lojas: ["sessoes", "pedacos"], modo: "readwrite" }, (t) => removerSessao(t, sessao));
  }

  /**
   * Na abertura do app: toda sessão que ficou aberta (o app caiu no meio da gravação) vira uma gravação guardada, montada com os pedaços que chegaram, na ordem. `excluir` é o que está
   * gravando agora (não é uma sobra). A duração é estimada (um pedaço por segundo). Sessão sem nenhum pedaço é só apagada. Devolve as gravações recuperadas.
   */
  async recuperarSessoes(excluir: readonly string[] = []): Promise<MetaGravacao[]> {
    const banco = await this.banco();
    const sessoes = await sessoesAbertas(banco);
    const recuperadas: MetaGravacao[] = [];
    for (const s of sessoes) {
      if (excluir.includes(s.id) || this.encerradas.has(s.id)) continue;
      const meta = await this.tentarRecuperar(banco, s);
      if (meta) recuperadas.push(meta);
    }
    return recuperadas;
  }

  /** Uma sessão que não dá para recuperar (pouco espaço: a cópia inteira precisa de mais lugar que os pedaços) NÃO impede as outras: fica como está e a próxima abertura tenta de novo. */
  private async tentarRecuperar(banco: IDBDatabase, s: SessaoAberta): Promise<MetaGravacao | null> {
    try {
      return await this.recuperarUma(banco, s);
    } catch (e) {
      console.warn(`gravador: não foi possível recuperar a gravação ${s.id}`, e);
      return null;
    }
  }

  private async recuperarUma(banco: IDBDatabase, s: SessaoAberta): Promise<MetaGravacao | null> {
    const { blob, pedacos } = await juntarPedacos(banco, s);
    const meta = blob.size > 0 ? metaRecuperada(s, { pedacos, bytes: blob.size }) : null;
    const dados = meta ? await blob.arrayBuffer() : null;
    const arquivo = meta && dados ? { meta, dados } : null;
    // Numa transação só: a gravação entra e a sessão sai (ou nada muda, e a próxima abertura tenta de novo).
    await transacao({ banco, lojas: ["meta", "blobs", "sessoes", "pedacos"], modo: "readwrite" }, (t) => {
      if (arquivo) guardarArquivo(t, arquivo);
      removerSessao(t, s.id);
    });
    this.encerradas.add(s.id);
    return meta;
  }
}

/** Os registros das sessões que estão abertas no banco. */
async function sessoesAbertas(banco: IDBDatabase): Promise<SessaoAberta[]> {
  return (await transacao({ banco, lojas: ["sessoes"], modo: "readonly" }, (t) => pedido(t.objectStore("sessoes").getAll()))) as SessaoAberta[];
}

/** Os pedaços de uma sessão, na ordem, juntados num arquivo (do tipo da sessão); devolve também quantos eram. */
async function juntarPedacos(banco: IDBDatabase, s: SessaoAberta): Promise<{ blob: Blob; pedacos: number }> {
  const faixa = faixaDaSessao(s.id);
  const guardados = (await transacao({ banco, lojas: ["pedacos"], modo: "readonly" }, (t) => pedido(t.objectStore("pedacos").getAll(faixa)))) as { dados: ArrayBuffer }[];
  const blob = new Blob(
    guardados.map((p) => p.dados),
    { type: s.tipo },
  );
  return { blob, pedacos: guardados.length };
}
