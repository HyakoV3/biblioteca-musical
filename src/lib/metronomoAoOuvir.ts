// "Ouvir" no Afinador com o metrônomo tocando (I-32, I-35): o clique que sai do alto-falante entraria no microfone e atrapalharia a leitura da nota.

/**
 * O metrônomo deve parar quando a escuta do microfone liga? Sim se ele toca E não há fone. Com fone, o clique não volta ao microfone: segue.
 * `temFone` vem de `foneConectado()`, que devolve `false` fora do Android, com uma ponte antiga ou se a ponte falhar: a rota desconhecida conta como SEM fone,
 * porque errar para o lado de parar só custa um toque para religar, e errar para o outro lado estraga a leitura sem a pessoa saber por quê.
 */
export function devePararMetronomoAoOuvir({ metronomoLigado, temFone }: { metronomoLigado: boolean; temFone: boolean | null | undefined }): boolean {
  return metronomoLigado && temFone !== true;
}
