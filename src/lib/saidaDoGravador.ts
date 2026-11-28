// Sair da aba Gravador (I-49): com o serviço do Android ligado (`protegida`) a gravação segue; sem ele (navegador, desktop) sair PARA a gravação.
// Esta regra pura decide se a pessoa precisa ser avisada antes (em vez de a gravação parar em silêncio).
export function saidaParaAGravacao(s: { gravando: boolean; protegida: boolean }): boolean {
  return s.gravando && !s.protegida;
}

/** O que o toque no botão de troca faz: navega, ou primeiro mostra o aviso (só se sair pararia a gravação e o aviso ainda não está aberto). */
export function passoDoChip(s: { gravando: boolean; protegida: boolean }, avisoAberto: boolean): "navegar" | "avisar" {
  return saidaParaAGravacao(s) && !avisoAberto ? "avisar" : "navegar";
}

/** O aviso aberto só vale enquanto sair ainda pararia a gravação: terminou (ou ganhou o serviço), fecha, e uma gravação nova não o reabre sozinha. */
export function avisoDepoisDeMudar(avisando: boolean, s: { gravando: boolean; protegida: boolean }): boolean {
  return avisando && saidaParaAGravacao(s);
}
