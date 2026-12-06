// O veredito do diagnóstico de som: as entradas e o código que a tela traduz. Separado de `diagnosticoSom.ts`, que o reexporta.
import type { Acustico } from "./diagnosticoSom";
import type { ResultadoDaMusica } from "./diagnosticoSomNotas";

/** Pico mínimo (dBFS) no fim do grafo de áudio do app para dizer que "o app gerou o som". */
export const PICO_DO_APP_MIN_DBFS = -40;

export type EstadoDoContexto = "running" | "suspended" | "interrupted" | "closed" | "desconhecido";
export type Ouviu = "sim" | "nao" | null;
export type EstadoDoMic = "ok" | "mudo" | "quase_mudo" | "sem_dados" | "pulado";

export type EntradaDoVeredito = {
  /** O resultado do trecho de música (segunda etapa); ausente ou null = a etapa não existiu. */
  musica?: ResultadoDaMusica | null;
  /** O estado do contexto depois do `resume()` com prazo. */
  estado: EstadoDoContexto;
  /** O relógio do contexto andou como o real (ver `razaoDoRelogio`); null se não foi medido. */
  relogioOk: boolean | null;
  /** O pico (dBFS) no fim do grafo de áudio do app, ou null se não foi medido. */
  picoDoApp: number | null;
  /** A resposta da pessoa ao "ouviu o bipe?" (tocado SEM microfone). */
  ouviu: Ouviu;
  acustico: Acustico;
  mic: EstadoDoMic;
  /** O aparelho aplicou cancelamento de eco, apesar de termos pedido sem: ele pode ter apagado o tom. */
  ecoAplicado: boolean | null;
};

export type CodigoDoVeredito =
  | "tudo_ok"
  | "contexto_nao_sobe"
  | "relogio_parado"
  | "app_nao_gerou"
  | "pessoa_nao_ouviu"
  | "pessoa_nao_ouviu_mic_ouviu"
  | "mic_mudo"
  | "mic_nao_ouve"
  | "inconclusivo_eco"
  | "musica_nao_chega"
  | "musica_parcial"
  | "inconclusivo";

/** O app não gera som de jeito nenhum (contexto, relógio ou pico), ou `null` se nada disso impede. */
function vereditoDoApp(e: EntradaDoVeredito): CodigoDoVeredito | null {
  if (e.estado !== "running") return "contexto_nao_sobe";
  if (e.relogioOk === false) return "relogio_parado";
  return e.picoDoApp !== null && e.picoDoApp < PICO_DO_APP_MIN_DBFS ? "app_nao_gerou" : null;
}

/** Os bipes voltaram e a pessoa ouviu: o caminho de áudio está provado; a música diz se a SÍNTESE do app também chega (ver `juntarNotas`). */
function vereditoDaMusica(e: EntradaDoVeredito): CodigoDoVeredito {
  if (e.musica === "erro") return "musica_nao_chega";
  if (e.musica === "nao") return e.ecoAplicado ? "inconclusivo_eco" : "musica_nao_chega"; // o cancelamento de eco pode apagar a música, que vem uns 3 s depois dos bipes
  if (e.musica === "parcial") return "musica_parcial";
  return "tudo_ok"; // detectada, inconclusivo (o bipe já provou o caminho), pulado ou sem a etapa
}

/** O veredito quando os bipes não provaram o caminho inteiro (ou nem foram medidos): depende do que o microfone ouviu e da resposta da pessoa. */
function vereditoDoMicrofone(e: EntradaDoVeredito): CodigoDoVeredito {
  if (e.acustico === "detectado" || e.acustico === "pulado") return e.ouviu === "sim" ? "tudo_ok" : "inconclusivo";
  if (e.acustico === "nao" && e.ecoAplicado) return "inconclusivo_eco";
  if (e.acustico === "nao" || e.acustico === "fraco") return e.ouviu === "sim" ? "mic_nao_ouve" : "inconclusivo";
  return "inconclusivo";
}

/**
 * O que o conjunto de medidas significa, em um código que a tela traduz. A ordem importa: primeiro o que impede o app de gerar som, depois o que a pessoa ouviu, por último o microfone.
 * "O app gerou o som" não prova que ele SAIU (o Chromium pode cair numa saída falsa em que o relógio anda): quem prova é a pessoa ouvindo, ou o microfone.
 */
export function veredito(e: EntradaDoVeredito): CodigoDoVeredito {
  const doApp = vereditoDoApp(e);
  if (doApp) return doApp;
  if (e.ouviu === "nao") return e.acustico === "detectado" ? "pessoa_nao_ouviu_mic_ouviu" : "pessoa_nao_ouviu";
  if (e.mic === "mudo" || e.mic === "quase_mudo") return "mic_mudo";
  return e.acustico === "detectado" && e.ouviu === "sim" ? vereditoDaMusica(e) : vereditoDoMicrofone(e);
}
