// O "agora" dos grupos por dia da lista de gravações (Hoje, Ontem...): renovado a cada minuto e ao voltar à aba, para "Hoje" não ficar errado depois da meia-noite.

const UM_MINUTO_MS = 60_000;

/** Chama `renovar` a cada minuto e quando a aba volta a ficar visível. Devolve a função que desliga tudo. */
export function renovarComOTempo(renovar: () => void): () => void {
  const id = setInterval(renovar, UM_MINUTO_MS);
  document.addEventListener("visibilitychange", renovar);
  return () => {
    clearInterval(id);
    document.removeEventListener("visibilitychange", renovar);
  };
}
