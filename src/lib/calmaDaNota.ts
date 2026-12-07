// A leitura calma de "Qual nota é essa?": o `Estabilizador` diz qual nota é e o `SuavizadorDeCents` acalma onde a bola fica e qual número aparece (I-41). Os dois andam juntos, com o MESMO `agora`.
import { criarEstabilizador, type Bruta, type Estabilizador, type Estado } from "./detector";
import { criarSuavizador, type Suave, type SuavizadorDeCents } from "./suavizador";

export class CalmaDaNota {
  constructor(
    private readonly estabilizador: Estabilizador = criarEstabilizador(),
    private readonly suavizador: SuavizadorDeCents = criarSuavizador(),
  ) {}

  reiniciar(): void {
    this.estabilizador.reiniciar();
    this.suavizador.reiniciar();
  }

  /** Uma leitura bruta do instante: a nota (o estado) e os cents calmos (nulo em silêncio). */
  entrar(agora: number, bruta: Bruta | null): { estado: Estado; suave: Suave | null } {
    const estado = this.estabilizador.entrar(agora, bruta);
    return { estado, suave: this.suavizador.entrar(agora, estado) };
  }
}

export const criarCalma = (): CalmaDaNota => new CalmaDaNota();
