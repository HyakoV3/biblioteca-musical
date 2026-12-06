import { describe, expect, it, vi } from "vitest";
import { rodarDiagnostico } from "../src/lib/diagnosticoSomTeste";
import { mexerNoMicrofone, mundo, rodarCancelandoEm } from "./apoio-diagnostico";

describe("rodarDiagnostico", () => {
  describe("a segunda etapa (música)", () => {
    it("a música não chega ao microfone (sem eco aplicado): musica_nao_chega", async () => {
      const m = mundo([{}], { musica: { ouve: false } });
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.acustico).toBe("detectado");
      expect(r!.musica).toMatchObject({ resultado: "nao", detectadas: 0, validas: 8 });
      expect(r!.veredito).toBe("musica_nao_chega");
    });

    it("a música não chega e o aparelho aplicou cancelamento de eco: inconclusivo_eco", async () => {
      const m = mundo([{}], { musica: { ouve: false } });
      mexerNoMicrofone(m.deps, (s) => {
        (s.getAudioTracks()[0] as unknown as { getSettings: () => object }).getSettings = () => ({ echoCancellation: true, noiseSuppression: false, autoGainControl: false, sampleRate: 48000 });
      });
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.mic.echoCancellation).toBe(true);
      expect(r!.veredito).toBe("inconclusivo_eco");
    });

    it("só 5 das 8 notas chegam: parcial → musica_parcial", async () => {
      const m = mundo([{}], { musica: { notasOuvidas: 5 } });
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.musica).toMatchObject({ resultado: "parcial", detectadas: 5, validas: 8 });
      expect(r!.veredito).toBe("musica_parcial");
    });

    it("a música soa um semitom fora: as notas não batem (nao)", async () => {
      const m = mundo([{}], { musica: { semitons: 1 } });
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.musica!.resultado).toBe("nao");
      expect(r!.veredito).toBe("musica_nao_chega");
    });

    it("o tocar lança (o contexto do player não sobe): erro \"contexto\" → musica_nao_chega, e o player é fechado", async () => {
      const m = mundo([{}], { musica: { tocarLanca: true } });
      const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
      const r = await rodarDiagnostico(m.deps, m.controle);
      aviso.mockRestore();
      expect(r!.musica).toMatchObject({ resultado: "erro", erro: "contexto" });
      expect(r!.veredito).toBe("musica_nao_chega");
      expect(m.log.playersFechados).toBe(1);
    });

    it("o audivel() para no meio (mais de 300 ms): inconclusivo com erro \"interrompido\" e o veredito segue tudo_ok", async () => {
      const m = mundo([{}], { musica: { pararEmS: 2 } });
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.musica).toMatchObject({ resultado: "inconclusivo", erro: "interrompido" });
      expect(r!.veredito).toBe("tudo_ok");
      expect(m.log.playersParados).toBe(1);
      expect(m.log.playersFechados).toBe(1);
    });

    it("o microfone muta no meio da música: inconclusivo (interrompido), sem culpar a síntese do app", async () => {
      const m = mundo();
      const pedir = m.deps.pedirMicrofone;
      m.deps.pedirMicrofone = async () => {
        const s = await pedir();
        Object.defineProperty(s.getAudioTracks()[0], "muted", { get: () => m.log.passos.includes("musica") });
        return s;
      };
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.musica).toMatchObject({ resultado: "inconclusivo", erro: "interrompido" });
      expect(r!.veredito).toBe("tudo_ok");
    });

    it("cancelar com o tocar lançando devolve null (não vira erro da música)", async () => {
      const m = mundo([{}], { musica: { tocarLanca: true } });
      m.controle.cancelado = () => m.log.passos.includes("musica");
      expect(await rodarDiagnostico(m.deps, m.controle)).toBeNull();
    });

    it("gate fechado: sem os tons detectados a etapa é pulada com o motivo \"tons\" e nenhum player nasce", async () => {
      const m = mundo([{ micOuve: false }]);
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.musica).toEqual({ resultado: "pulado", motivo: "tons" });
      expect(m.log.playersCriados).toBe(0);
    });

    it("com fone ou Bluetooth: pulado com o motivo \"fone\"", async () => {
      const m = mundo([{}], { rota: "bluetooth", nativo: { volumeMidia: 5, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["bluetooth"] } });
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.musica).toEqual({ resultado: "pulado", motivo: "fone" });
      expect(m.log.playersCriados).toBe(0);
    });

    it("cancelar durante a música fecha o player, o microfone e o contexto, e devolve null", async () => {
      const { m, r } = await rodarCancelandoEm("musica");
      expect(r).toBeNull();
      expect(m.log.playersFechados).toBe(1);
      expect(m.log.faixasParadas).toBe(1);
      expect(m.log.ctxFechados).toBe(1);
    });

    it("cancelar com o tocar ainda pendente fecha o player (registrado ANTES do await)", async () => {
      const m = mundo();
      let cancelou = false;
      m.controle.cancelado = () => cancelou;
      const criar = m.deps.criarPlayer;
      m.deps.criarPlayer = () => {
        const p = criar();
        const tocar = p.tocar;
        p.tocar = async (v, o) => {
          const x = await tocar(v, o);
          cancelou = true;
          return x;
        };
        return p;
      };
      expect(await rodarDiagnostico(m.deps, m.controle)).toBeNull();
      expect(m.log.playersFechados).toBe(1);
    });

    it("o som gravado que falhou aparece na origem do relatório", async () => {
      const m = mundo([{}], { musica: { origem: "gravado" } });
      const r = await rodarDiagnostico(m.deps, m.controle);
      expect(r!.musica!.origem).toBe("gravado");
    });
  });

});
