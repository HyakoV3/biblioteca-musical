// O limite de espera de uma promessa (usado ao abrir e ao guardar no banco das gravações).

/** O prazo de `comLimite` acabou (a escrita pode ainda terminar): um erro próprio, para quem trata não precisar comparar o texto da mensagem. */
export class LimiteEstourado extends Error {
  constructor(motivo: string) {
    super(motivo);
    this.name = "LimiteEstourado";
  }
}

/**
 * Espera `promessa`, mas rejeita com `motivo` se ela não terminar em `ms`. Uma escrita no IndexedDB que nunca confirma (visto só no CI) deixaria a tela esperando para
 * sempre, sem erro e sem a gravação; assim a tela mostra o erro e deixa a gravação ao alcance (ouvir e enviar). O temporizador é desfeito quando a promessa termina.
 */
export function comLimite<T>(promessa: Promise<T>, { ms, motivo }: { ms: number; motivo: string }): Promise<T> {
  let relogio: ReturnType<typeof setTimeout> | undefined;
  const estouro = new Promise<never>((_, falha) => {
    relogio = setTimeout(() => falha(new LimiteEstourado(motivo)), ms);
  });
  return Promise.race([promessa, estouro]).finally(() => clearTimeout(relogio));
}
