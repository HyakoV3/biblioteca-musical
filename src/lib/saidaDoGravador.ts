// Sair da aba Gravador (I-49): com o serviço do Android ligado (`protegida`) a gravação segue; sem ele (navegador, desktop) sair PARA a gravação.
// Esta regra pura decide se a pessoa precisa ser avisada antes (em vez de a gravação parar em silêncio).
export function saidaParaAGravacao(s: { gravando: boolean; protegida: boolean }): boolean {
  return s.gravando && !s.protegida;
}
