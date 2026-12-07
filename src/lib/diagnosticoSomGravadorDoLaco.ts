// O `Gravador` do app adaptado ao que o laço de gravação do diagnóstico de som usa (`Captacao["gravador"]`).
import type { Captacao } from "./diagnosticoLacoTipos";
import type { Gravador } from "./gravador";

/** Para o gravador e solta o endereço que ele criou para tocar de volta: o laço usa só o `blob`. */
async function pararSemEndereco(gravador: Gravador) {
  const g = await gravador.parar();
  if (g) URL.revokeObjectURL(g.url); // o endereço que o Gravador criou para tocar de volta não fica preso
  return g;
}

/** O `Gravador` do app (o MESMO caminho do Gravador de verdade, sem filtro) no formato que o laço usa. */
class GravadorDoLaco {
  constructor(private readonly gravador: Gravador) {}
  iniciar = () => this.gravador.iniciar({ filtro: "desligado" });
  parar = () => pararSemEndereco(this.gravador);
  soltar = () => this.gravador.soltar();
  get aoInterromper() {
    return this.gravador.aoInterromper;
  }
  set aoInterromper(f) {
    this.gravador.aoInterromper = f;
  }
}

export const gravadorDoLaco = (gravador: Gravador): Captacao["gravador"] => new GravadorDoLaco(gravador);
