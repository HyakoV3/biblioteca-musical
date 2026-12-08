// As ações dos cartões do Player (redefinir vozes e instrumentos, restaurar o padrão, mudar o tom e o modo gravado/sintetizado de cada voz). Mexem na `cfg` do hino (que é reativa), então
// podem viver fora do componente.
import type { Hino } from "./biblioteca.svelte";
import type { TipoVoz } from "./instrumentos";
import { instrumentoAoMudarModo, transposicaoApos } from "./playerAjustes";
import { padrao } from "./preferencias";
import { realistasDaVoz } from "./realista";
import { reproducao } from "./reproducao.svelte";
import { sons } from "./sons/pacotes.svelte";

type Cfg = ReturnType<typeof reproducao.config>;

/** Os controles do Player de um hino: `cfg` são os ajustes dele e `padraoAndamento`, o andamento a que "Restaurar padrão" volta. */
export function controlesDoPlayer({ hino, cfg, padraoAndamento }: { hino: Hino; cfg: Cfg; padraoAndamento: number }) {
  // Sons gravados (pacote opcional): só aparecem os que já foram baixados e servem à voz.
  const gravadosDaVoz = (tipo: TipoVoz | null) => realistasDaVoz(tipo).filter((id) => sons.instalado(id));
  const aoMudarVoz = (i: number) => reproducao.volumeAoVivo(hino.numero, i);
  return {
    gravadosDaVoz,
    aoMudarVoz,
    /** O alternador troca o modo da voz mantendo o instrumento quando há equivalente (flauta sintetizada <-> flauta gravada). */
    mudarModo: (i: number, { tipo, gravado }: { tipo: TipoVoz | null; gravado: boolean }) => {
      cfg.instrumentos[i] = instrumentoAoMudarModo(cfg.instrumentos[i], { gravado, instalados: gravadosDaVoz(tipo) });
    },
    /** Só volume e silenciar, e o atalho "Só a minha voz" do hino volta ao conjunto (valem na hora, até tocando). Os instrumentos têm o seu próprio botão. */
    redefinirVozes: () => {
      const p = padrao();
      cfg.volumes = hino.vozes.map(() => p.volume);
      cfg.mudas = hino.vozes.map(() => p.muda);
      reproducao.definirSolo(hino, null); // também aplica o ganho de cada voz na hora
    },
    /** Só os instrumentos (voltam ao padrão). Só muda parado ou pausado, como a escolha de cada instrumento. */
    redefinirInstrumentos: () => {
      cfg.instrumentos = hino.vozes.map(() => padrao().instrumento);
    },
    restaurarPadrao: () => {
      cfg.andamento = padraoAndamento;
      cfg.transposicao = 0;
    },
    mudarTom: (d: number) => (cfg.transposicao = transposicaoApos(cfg.transposicao, d)),
  };
}
