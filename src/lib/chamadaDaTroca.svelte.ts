/**
 * Pede ao botão flutuante de troca rápida (I-49) que chame a atenção: ele pisca e, se estava escondido (rolando para baixo), aparece.
 * Quem pede é o círculo de gravar desligado (sem fone): o que ele não faz, o Gravador faz (gravar sem tocar junto).
 */
class ChamadaDaTroca {
  /** Quantas vezes foi chamado; o botão observa a mudança. */
  vezes = $state(0);

  chamar() {
    this.vezes++;
  }
}

export const chamadaDaTroca = new ChamadaDaTroca();
