import { describe, expect, it } from "vitest";
import { rodarDiagnostico } from "../src/lib/diagnosticoSomTeste";
import { mundo } from "./apoio-diagnostico";

describe("o laço de gravação (fase 2, I-58)", () => {
  const rodar = async (laco = {}, cenario = {}, opcoes = {}) => {
    const m = mundo([cenario], { ...opcoes, laco });
    return { m, r: await rodarDiagnostico(m.deps, m.controle) };
  };

  it("caminho feliz: toca, grava, confere e o detector acusa o Lá5; sessão e gravador devolvidos", async () => {
    const { m, r } = await rodar();
    expect(r!.laco).toMatchObject({ resultado: "ok", bytes: 64 });
    expect(r!.veredito).toBe("tudo_ok");
    expect(m.log).toMatchObject({ gravadorSolto: 1, sessaoRestaurada: 1 });
  });

  it("não tocou: o pico do app na nota é baixo", async () => {
    expect((await rodar({ semSom: true })).r!.laco).toMatchObject({ resultado: "nao_tocou" });
  });

  it("não gravou: o gravador não abre, não entrega arquivo ou o arquivo não decodifica", async () => {
    expect((await rodar({ gravadorFalha: true })).r!.laco).toMatchObject({ resultado: "nao_gravou", erro: "gravador" });
    expect((await rodar({ semArquivo: true })).r!.laco).toMatchObject({ resultado: "nao_gravou" });
    expect((await rodar({ decodificarFalha: true })).r!.laco).toMatchObject({ resultado: "nao_gravou", erro: "decodificar" });
  });

  it("gravou mudo, gravou sem a nota e detector que não reconhece", async () => {
    expect((await rodar({ gravacao: { notas: [null, null, null, null], ruido: 0 } })).r!.laco).toMatchObject({ resultado: "gravou_mudo" });
    expect((await rodar({ gravacao: { notas: [null, null, null, null] } })).r!.laco).toMatchObject({ resultado: "gravou_sem_nota" });
    expect((await rodar({ gravacao: { notas: [0, 1, 2, 3].map(() => ({ amplitude: 0.006 })) } })).r!.laco).toMatchObject({ resultado: "detector_nao_reconheceu", corretas: 0 });
  });

  it("a gravação cortada pelo sistema não culpa o gravador: inconclusivo (interrompido)", async () => {
    expect((await rodar({ interrompe: true, gravacao: { notas: [null, null, null, null] } })).r!.laco).toMatchObject({ resultado: "inconclusivo", erro: "interrompido" });
  });

  it("sem arquivo e com a gravação cortada pelo sistema: inconclusivo (interrompido), não culpa o gravador", async () => {
    expect((await rodar({ interrompe: true, semArquivo: true })).r!.laco).toMatchObject({ resultado: "inconclusivo", erro: "interrompido", sessaoAntes: "auto" });
  });

  it("o gravador que não abre ainda registra a sessão de áudio de antes (o caso do iOS)", async () => {
    expect((await rodar({ gravadorFalha: true, sessao: "playback" })).r!.laco).toMatchObject({ resultado: "nao_gravou", erro: "gravador", sessaoAntes: "playback" });
  });

  it("um erro da ANÁLISE (não da decodificação) vira erro genérico, não nao_gravou", async () => {
    expect((await rodar({ decodificarLixo: true })).r!.laco).toMatchObject({ resultado: "erro" });
  });

  it("o gravador é solto ANTES de a sessão de áudio ser restaurada (também ao cancelar)", async () => {
    expect((await rodar()).m.log.liberacao).toEqual(["gravador", "sessao"]);
    expect((await rodar({}, {}, { cancelarEm: "laco_gravando" })).m.log.liberacao).toEqual(["gravador", "sessao"]);
  });

  it("com fone o laço é pulado (a caixinha não toca) e nada é gravado", async () => {
    const { m, r } = await rodar({}, {}, { rota: "bluetooth", nativo: { volumeMidia: 7, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["bluetooth"] } });
    expect(r!.laco).toEqual({ resultado: "pulado", motivo: "fone" });
    expect(m.log).toMatchObject({ gravadorIniciado: 0, sessaoEntrou: 0 });
  });

  it("sem a etapa dos tons detectados, o laço fica pulado por causa dos tons", async () => {
    const { m, r } = await rodar({}, { micOuve: false });
    expect(r!.laco).toEqual({ resultado: "pulado", motivo: "tons" });
    expect(m.log.gravadorIniciado).toBe(0);
  });

  it("sem audioSession (Android): sessaoAntes é null e o laço roda igual", async () => {
    expect((await rodar({ sessao: null })).r!.laco).toMatchObject({ resultado: "ok", sessaoAntes: null });
  });

  it("cancelar no meio do laço solta o gravador e restaura a sessão", async () => {
    const { m, r } = await rodar({}, {}, { cancelarEm: "laco_gravando" });
    expect(r).toBeNull();
    expect(m.log).toMatchObject({ gravadorSolto: 1, sessaoRestaurada: 1 });
  });
});
