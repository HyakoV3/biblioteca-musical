import { describe, expect, it, vi } from "vitest";
import { rodarDiagnostico, permissaoDoErro } from "../src/lib/diagnosticoSomTeste";
import { mundo } from "./apoio-diagnostico";

describe("rodarDiagnostico", () => {
  it("caminho feliz: a pessoa ouviu e o microfone ouviu os 3 tons → tudo_ok, e tudo é fechado", async () => {
    const m = mundo();
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r).not.toBeNull();
    expect(r!.veredito).toBe("tudo_ok");
    expect(r!.acustico).toBe("detectado");
    expect(r!.tons.map((t) => t.resultado)).toEqual(["detectado", "detectado", "detectado"]);
    expect(r!.contexto.estado).toBe("running");
    expect(r!.contexto.razaoRelogio).toBeCloseTo(1, 1);
    expect(r!.contexto.picoDoAppDb).toBeGreaterThan(-10);
    expect(r!.mic).toMatchObject({ estado: "ok", permissao: "concedida", echoCancellation: false });
    expect(m.log.passos).toEqual(["preparando", "bipe", "pergunta", "silencio", "tons", "musica", "laco_gravando", "laco_conferindo", "pronto"]);
    expect(m.log.faixasParadas).toBe(2); // o microfone do teste é solto antes do laço e de novo no fechamento (parar duas vezes não faz mal)
    expect(m.log.ctxFechados).toBe(1);
    expect(r!.laco).toMatchObject({ resultado: "ok", formato: "webm (opus)", sessaoAntes: "auto", midiDetectado: 81 });
    expect(m.log).toMatchObject({ gravadorIniciado: 1, gravadorSolto: 1, sessaoEntrou: 1, sessaoRestaurada: 1 });
    expect(r!.musica).toMatchObject({ resultado: "detectada", origem: "sintetizado", instrumento: "orgao_principal", transposicao: 12, andamento: 80, detectadas: 8, validas: 8 });
    expect(r!.musica!.notas!.map((x) => x.midi)).toEqual([71, 71, 72, 74, 74, 72, 71, 69]);
    expect(r!.musica!.notas!.every((x) => x.resultado === "detectada")).toBe(true);
    expect(m.log.playersCriados).toBe(1);
    expect(m.log.playersFechados).toBe(1);
  });

  it("a pergunta vem ANTES de o microfone abrir", async () => {
    const m = mundo();
    const ordem: string[] = [];
    const pedir = m.deps.pedirMicrofone;
    m.deps.pedirMicrofone = async () => (ordem.push("microfone"), pedir());
    const ouviu = m.controle.perguntarOuviu;
    m.controle.perguntarOuviu = async () => (ordem.push("pergunta"), ouviu());
    await rodarDiagnostico(m.deps, m.controle);
    expect(ordem).toEqual(["pergunta", "microfone"]);
  });

  it("microfone entregando só zeros → mic_mudo", async () => {
    const m = mundo([{ micMudo: true, micOuve: false }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.mic.estado).toBe("mudo");
    expect(r!.veredito).toBe("mic_mudo");
  });

  it("a pessoa NÃO ouviu e o microfone também não: pessoa_nao_ouviu (volume, rota ou hardware)", async () => {
    const m = mundo([{ micOuve: false }], { ouviu: "nao" });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.ouviu).toBe("nao");
    expect(r!.veredito).toBe("pessoa_nao_ouviu");
  });

  it("a pessoa ouviu e o microfone não ouve o tom: mic_nao_ouve", async () => {
    const m = mundo([{ micOuve: false }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.acustico).toBe("nao");
    expect(r!.veredito).toBe("mic_nao_ouve");
  });

  it("o contexto não sobe: veredito contexto_nao_sobe, sem pergunta e sem abrir o microfone", async () => {
    const m = mundo([{ estado: "suspended" }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).toBe("contexto_nao_sobe");
    expect(m.log.perguntas).toBe(0);
    expect(m.log.microfonePedido).toBe(0);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("o resume() que nunca resolve: desiste no prazo e diz contexto_nao_sobe", async () => {
    vi.useFakeTimers();
    try {
      const m = mundo();
      const criar = m.deps.criarContexto;
      m.deps.criarContexto = () => {
        const c = criar();
        (c as unknown as { resume: () => Promise<void> }).resume = () => new Promise(() => {});
        return c;
      };
      const p = rodarDiagnostico(m.deps, m.controle);
      await vi.advanceTimersByTimeAsync(2000);
      const r = await p;
      expect(r!.veredito).toBe("contexto_nao_sobe");
    } finally {
      vi.useRealTimers();
    }
  });

  it("atraso de partida do relógio (~250 ms em 0) NÃO vira relogio_parado: mede depois que ele parte (o caso do Motorola edge 30 pro, razão 0,6)", async () => {
    const m = mundo([{ partidaMs: 250 }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).not.toBe("relogio_parado");
    expect(r!.contexto.razaoRelogio).toBeGreaterThan(0.9); // o relógio falso anda exato depois de partir
    expect(r!.contexto.razaoRelogio).toBeLessThan(1.1);
    expect(m.log.perguntas).toBe(1);
  });

  it("cancelar enquanto espera o relógio partir é percebido na hora (sem esperar o prazo todo) e fecha tudo", async () => {
    const m = mundo([{ relogioParado: true }]);
    let esperas = 0;
    const esperar = m.deps.esperar;
    m.deps.esperar = async (ms) => {
      esperas++;
      await esperar(ms);
    };
    m.controle.cancelado = () => esperas >= 2;
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r).toBeNull();
    expect(esperas).toBeLessThanOrEqual(3);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("relógio do contexto parado (saída falsa): relogio_parado, sem tocar nada", async () => {
    const m = mundo([{ relogioParado: true }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).toBe("relogio_parado");
    expect(r!.contexto.razaoRelogio).toBe(0);
    expect(m.log.perguntas).toBe(0);
  });

  it("o app não gerou sinal (pico baixo no fim do grafo): app_nao_gerou", async () => {
    const m = mundo([{ appGera: false }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).toBe("app_nao_gerou");
  });

  it("com Bluetooth (ou fone) a etapa acústica é pulada e vale a palavra da pessoa", async () => {
    const m = mundo([{}], { rota: "bluetooth", nativo: { volumeMidia: 5, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["bluetooth", "alto-falante"] } });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(m.log.microfonePedido).toBe(0);
    expect(r!.acustico).toBe("pulado");
    expect(r!.mic.estado).toBe("pulado");
    expect(r!.veredito).toBe("tudo_ok");
  });

  it("permissão do microfone negada: guarda o motivo em uma palavra e segue sem o microfone", async () => {
    const m = mundo([{}], { negarMicrofone: true });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.mic.permissao).toBe("negada");
    expect(r!.mic.estado).toBe("sem_dados");
    expect(m.log.faixasParadas).toBe(0);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("se o tom não volta no modo escolhido mas volta no contexto padrão, registra a repetição (achou a causa)", async () => {
    const m = mundo([{ micOuve: false }, { micOuve: true }], { modo: "atraso" });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.acustico).toBe("nao");
    expect(r!.contexto.repeticaoPadrao).toBe("detectado");
    expect(m.log.passos).toContain("repetindo");
    expect(m.log.ctxFechados).toBe(2); // o do app e o padrão
  });

  it("no modo automático não há repetição (já é o contexto padrão)", async () => {
    const m = mundo([{ micOuve: false }], { modo: "automatico" });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.contexto.repeticaoPadrao ?? null).toBeNull();
    expect(m.log.passos).not.toContain("repetindo");
  });

  it("cancelado no meio: devolve null e FECHA o contexto e as faixas do microfone", async () => {
    const m = mundo([{}], { cancelarEm: "tons" });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r).toBeNull();
    expect(m.log.faixasParadas).toBe(1);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("cancelar ENQUANTO o diálogo de permissão está aberto não deixa o microfone ligado (as faixas são paradas)", async () => {
    const m = mundo();
    let cancelou = false;
    m.controle.cancelado = () => cancelou;
    const pedir = m.deps.pedirMicrofone;
    m.deps.pedirMicrofone = async () => {
      const s = await pedir();
      cancelou = true; // a pessoa tocou em Cancelar (ou o app foi para o fundo) enquanto o getUserMedia estava pendente
      return s;
    };
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r).toBeNull();
    expect(m.log.faixasParadas).toBe(1);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("se a repetição com o contexto padrão falha, o resultado principal NÃO se perde", async () => {
    const m = mundo([{ micOuve: false }], { modo: "atraso" });
    m.deps.contextoPadrao = () => {
      throw new Error("AudioContext recusado");
    };
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await rodarDiagnostico(m.deps, m.controle);
    aviso.mockRestore();
    expect(r).not.toBeNull();
    expect(r!.acustico).toBe("nao");
    expect(r!.tons).toHaveLength(3);
    expect(r!.mic.pisoRmsDb).not.toBeNull();
    expect(r!.contexto.repeticaoPadrao ?? null).toBeNull();
    expect(r!.veredito).toBe("mic_nao_ouve");
    expect(m.log.faixasParadas).toBe(1);
  });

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
      const pedir = m.deps.pedirMicrofone;
      m.deps.pedirMicrofone = async () => {
        const s = await pedir();
        (s.getAudioTracks()[0] as unknown as { getSettings: () => object }).getSettings = () => ({ echoCancellation: true, noiseSuppression: false, autoGainControl: false, sampleRate: 48000 });
        return s;
      };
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
      const m = mundo([{}], { cancelarEm: "musica" });
      const r = await rodarDiagnostico(m.deps, m.controle);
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

  it("cancelado antes de começar: null, e nada foi aberto", async () => {
    const m = mundo();
    m.controle.cancelado = () => true;
    expect(await rodarDiagnostico(m.deps, m.controle)).toBeNull();
    expect(m.log.microfonePedido).toBe(0);
    expect(m.log.ctxFechados).toBe(0);
  });

  it("o relatório sai pela lista branca: nada do userAgent além de modelo, Android e WebView", async () => {
    const m = mundo();
    const r = await rodarDiagnostico(m.deps, m.controle);
    const { montarRelatorio } = await import("../src/lib/diagnosticoRelatorio");
    const texto = JSON.stringify(montarRelatorio(r!));
    expect(texto).not.toContain("Mozilla");
    expect(texto).not.toContain("Build/");
    expect(JSON.parse(texto).aparelho).toEqual({ modelo: "23028RN4DG", android: "13", webview: "120.0.6099.230" });
  });
});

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

describe("permissaoDoErro", () => {
  it("traduz o erro do navegador numa palavra curta", () => {
    expect(permissaoDoErro({ name: "NotAllowedError" })).toBe("negada");
    expect(permissaoDoErro({ name: "NotFoundError" })).toBe("sem-microfone");
    expect(permissaoDoErro({ name: "NotSupportedError" })).toBe("indisponivel");
    expect(permissaoDoErro({ name: "AbortError" })).toBe("falhou");
    expect(permissaoDoErro(null)).toBe("falhou");
  });
});
