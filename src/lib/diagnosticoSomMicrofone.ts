// O microfone do diagnóstico de som: pedir, registrar o que o aparelho entregou (sem texto livre do navegador) e resumir o estado dele.

import type { EstadoDoMic, SilencioDigital } from "./diagnosticoSom";
import { checar, type Execucao } from "./diagnosticoSomTipos";

/** Por que o microfone não abriu, numa palavra curta (sem texto livre do navegador). */
export function permissaoDoErro(e: unknown): string {
  const nome = e && typeof e === "object" && "name" in e ? String((e as { name: unknown }).name) : "";
  if (nome === "NotAllowedError" || nome === "SecurityError" || nome === "PermissionDeniedError") return "negada";
  if (nome === "NotFoundError" || nome === "DevicesNotFoundError" || nome === "OverconstrainedError") return "sem-microfone";
  if (nome === "NotSupportedError" || nome === "TypeError") return "indisponivel";
  return "falhou";
}

/** Registra as faixas NA HORA, antes de qualquer `checar`: o diálogo de permissão pode ficar aberto por muito tempo e, se a pessoa cancelar nesse intervalo, o `finally` precisa parar o microfone. */
function registrarFaixas(x: Execucao, stream: MediaStream): void {
  x.abertos.push({ fechar: () => stream.getTracks().forEach((t) => t.stop()) });
}

/** Pede o microfone. Devolve a corrente, ou `null` se a pessoa negou ou não há microfone (registrado em `x`). */
export async function abrirMicrofone(x: Execucao): Promise<MediaStream | null> {
  let stream: MediaStream | null = null;
  try {
    stream = await x.d.pedirMicrofone();
    registrarFaixas(x, stream);
    x.entrada.mic.permissao = "concedida";
  } catch (e) {
    x.entrada.mic.permissao = permissaoDoErro(e);
    x.mic = "sem_dados";
  }
  checar(x.c);
  return stream;
}

// alguns WebViews devolvem texto ("all", "remote-only"): só booleano de verdade vale
const logico = (v: unknown): boolean | null => (typeof v === "boolean" ? v : null);

/** Guarda na entrada do relatório o que a faixa do microfone declara e devolve a faixa. */
export function registrarAjustes(x: Execucao, stream: MediaStream): MediaStreamTrack | undefined {
  const faixa = stream.getAudioTracks()[0];
  const ajustes = (faixa?.getSettings?.() ?? {}) as MediaTrackSettings;
  const m = x.entrada.mic;
  m.muted = typeof faixa?.muted === "boolean" ? faixa.muted : null;
  m.readyState = typeof faixa?.readyState === "string" ? faixa.readyState : null;
  m.echoCancellation = logico(ajustes.echoCancellation);
  m.noiseSuppression = logico(ajustes.noiseSuppression);
  m.autoGainControl = logico(ajustes.autoGainControl);
  m.sampleRate = typeof ajustes.sampleRate === "number" ? ajustes.sampleRate : null;
  x.eco = m.echoCancellation;
  return faixa;
}

/** O estado do microfone a partir da faixa (muda?) e do silêncio medido. */
export function estadoDoMic(mutado: boolean, silencio: SilencioDigital): EstadoDoMic {
  if (mutado || silencio === "digital") return "mudo";
  if (silencio === "quase") return "quase_mudo";
  return silencio === "vazio" ? "sem_dados" : "ok";
}
