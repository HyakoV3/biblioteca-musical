// As opções de um controle segmentado (Segmentado.svelte) em que uma delas é o "automático" (segue o sistema, o idioma ou a rota): essa mostra só o desenho
// do automático, para ganhar largura, e as outras o texto. O `rotulo` continua sendo o nome acessível e a dica de todas, inclusive da automática.
export function opcoesComAutomatico<T extends string>(ids: readonly T[], rotulo: (id: T) => string, idAuto: T) {
  return ids.map((id) => ({ valor: id, rotulo: rotulo(id), icone: id === idAuto ? ("automatico" as const) : undefined }));
}
