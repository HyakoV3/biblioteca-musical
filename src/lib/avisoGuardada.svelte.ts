// "Avisar quando uma gravação for guardada" fora do Gravador (aviso da tela do hino). O estado vive aqui para o aviso e o cartão de Ajustes enxergarem o mesmo valor.
import { lerAvisoGuardada, salvarAvisoGuardada } from "./preferencias";

class AvisoGuardada {
  ligado = $state(lerAvisoGuardada());

  definir(ligado: boolean) {
    this.ligado = ligado;
    salvarAvisoGuardada(ligado);
  }
}

export const avisoGuardada = new AvisoGuardada();
