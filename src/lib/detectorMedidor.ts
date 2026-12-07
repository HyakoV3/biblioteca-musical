// O `Medidor` do detector: acha a frequência de uma janela de amostras com o `pitchy` (método de McLeod). Reexportado por `detector.ts`.
import { PitchDetector } from "pitchy";
import { JANELA, VOLUME_MIN, rms, type Bruta } from "./detectorBase";

/** Acha a frequência de uma janela; nulo se o som é fraco demais ou a leitura não é confiável. */
export class Medidor {
  private readonly pitchy = PitchDetector.forFloat32Array(JANELA);
  constructor() {
    this.pitchy.minVolumeAbsolute = 0; // o corte de volume é nosso (`VOLUME_MIN`, em RMS)
  }
  medir(amostras: Float32Array, taxa: number): Bruta | null {
    const volume = rms(amostras);
    if (volume < VOLUME_MIN) return null;
    const [freq, clareza] = this.pitchy.findPitch(amostras, taxa);
    return { freq, clareza, volume };
  }
}
