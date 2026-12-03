// A sessão de áudio do iOS (`navigator.audioSession`, WebKit): o `getUserMedia` só grava com o tipo "play-and-record" (achado da sonda, #455, `docs/ios-sonda-webkit.md`). Quem grava define o tipo antes e
// o restaura depois. Fora do iOS a API não existe e nada acontece.

type SessaoWeb = { type: string };

/** A sessão de áudio do navegador, se há (WebKit recente); nulo no Android e no desktop. */
const sessaoDoNavegador = (): SessaoWeb | null => {
  const s = typeof navigator === "undefined" ? undefined : (navigator as { audioSession?: SessaoWeb }).audioSession;
  return s && typeof s.type === "string" ? s : null;
};

/**
 * Põe a sessão em "play-and-record" e devolve o tipo de antes (nulo sem a API) e o que o restaura. Restaurar é idempotente e nunca lança (o `finally` do teste pode chamá-lo mais de uma vez);
 * se a troca for recusada, nada muda e restaurar não faz nada.
 */
export function entrarEmGravacao(sessao: SessaoWeb | null = sessaoDoNavegador()): { antes: string | null; restaurar: () => void } {
  if (!sessao) return { antes: null, restaurar: () => {} };
  const antes = sessao.type;
  let trocada = false;
  try {
    sessao.type = "play-and-record";
    trocada = true;
  } catch (e) {
    console.warn("áudio: a sessão não aceitou play-and-record", e);
  }
  return {
    antes,
    restaurar: () => {
      if (!trocada) return;
      trocada = false;
      try {
        sessao.type = antes;
      } catch {
        /* a sessão se foi com a página */
      }
    },
  };
}
