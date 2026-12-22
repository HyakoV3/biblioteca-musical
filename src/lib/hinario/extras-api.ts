// A ponte com o Rust dos pacotes extras de hinos (src-tauri/src/extras.rs): listar, instalar e remover um pacote por `id`, sem tocar no hinário principal
// nem nos outros pacotes (docs/FORMATO.md, "Pacotes extras de hinos"). O estado e a tela usam isto; aqui não há estado.
import { invoke } from "@tauri-apps/api/core";
import type { Pacote } from "../biblioteca.svelte";

/** Um pacote extra instalado: o conteúdo, ou o erro de não ter podido ser lido (um pacote ruim não esconde os outros). */
export type PacoteExtraInstalado = { id: string; pacote: Pacote | null; erro: string | null };

/** Os pacotes extras instalados, em ordem de `id`. */
export const listarPacotesExtras = () => invoke<PacoteExtraInstalado[]>("listar_pacotes_extras");

/** Instala (ou atualiza) o pacote extra `id` a partir do texto do `hinario.json`, já baixado e conferido. Lança o erro do Rust (JSON de códigos) se for recusado; nada muda então. */
export const importarPacoteExtra = (id: string, json: string) => invoke<Pacote>("importar_pacote_extra", { pedido: { id, json } });

/** Apaga só o pacote extra `id` (hinário e partituras dele) e devolve os que restam. */
export const removerPacoteExtra = (id: string) => invoke<PacoteExtraInstalado[]>("remover_pacote_extra", { id });
