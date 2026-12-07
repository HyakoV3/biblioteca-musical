import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReproducaoDeGravacao } from "../src/lib/gravacaoReproducao.svelte";
import type { MetaGravacao } from "../src/lib/gravacoes";

// O player global das gravações (I-40), com um `<audio>` falso que só guarda o estado e dispara os eventos que o teste pedir.
class AudioFalso extends EventTarget {
  src = "";
  paused = true;
  ended = false;
  duration = NaN;
  currentTime = 0;
  falharNoPlay: Error | null = null;
  play = vi.fn(async () => {
    if (this.falharNoPlay) throw this.falharNoPlay;
    this.paused = false;
    this.dispatchEvent(new Event("play"));
  });
  pause = vi.fn(() => {
    if (this.paused) return;
    this.paused = true;
    this.dispatchEvent(new Event("pause"));
  });
  load = vi.fn();
  removeAttribute = vi.fn(() => {
    this.src = "";
  });
  getAttribute = () => this.src || null;
}

const meta = (id: string, segundos = 10): MetaGravacao => ({ id, criadaEm: 1, segundos, tipo: "audio/webm", bytes: 3 });

describe("ReproducaoDeGravacao", () => {
  let audio: AudioFalso;
  let blob: ReturnType<typeof vi.fn<(id: string) => Promise<Blob | null>>>;
  let pararOutros: ReturnType<typeof vi.fn<() => void>>;
  let p: ReproducaoDeGravacao;
  let urls: number;
  beforeEach(() => {
    audio = new AudioFalso();
    blob = vi.fn(async (_id: string): Promise<Blob | null> => new Blob(["x"]));
    pararOutros = vi.fn<() => void>();
    urls = 0;
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:fake/${++urls}`);
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    p = new ReproducaoDeGravacao({ blob, criarAudio: () => audio as unknown as HTMLAudioElement, pararOutros });
  });
  /** Toca uma gravação de 7 s cujo `<audio>` não informa a duração (`Infinity`): começa o truque de correção. */
  const tocarWebmSemDuracao = async () => {
    await p.tocar(meta("a", 7));
    audio.duration = Infinity;
    audio.dispatchEvent(new Event("loadedmetadata"));
  };

  it("tocar cala os outros sons, lê o arquivo e passa a tocar com a duração do registro", async () => {
    await p.tocar(meta("a", 42));
    expect(pararOutros).toHaveBeenCalledTimes(1);
    expect(p.atual?.id).toBe("a");
    expect(p.estado).toBe("tocando");
    expect(p.duracao).toBe(42);
    expect(audio.src).toBe("blob:fake/1");
  });

  it("pausar e continuar seguem o <audio>; o botão da mesma gravação alterna", async () => {
    await p.tocar(meta("a"));
    await p.alternarOuTocar(meta("a"));
    expect(p.estado).toBe("pausado");
    await p.alternarOuTocar(meta("a"));
    expect(p.estado).toBe("tocando");
    expect(blob).toHaveBeenCalledTimes(1); // não relê o arquivo
  });

  it("tocar B enquanto o arquivo de A é lido descarta A", async () => {
    let soltarA!: (b: Blob) => void;
    blob.mockImplementationOnce(() => new Promise<Blob>((ok) => (soltarA = ok)));
    const a = p.tocar(meta("a"));
    await p.tocar(meta("b"));
    soltarA(new Blob(["a"]));
    await a;
    expect(p.atual?.id).toBe("b");
    expect(urls).toBe(1);
  });

  it("um arquivo que não existe ou não toca devolve o erro ao item e limpa o miniplayer", async () => {
    blob.mockResolvedValueOnce(null);
    await p.tocar(meta("a"));
    expect(p.atual).toBeNull();
    expect(p.estado).toBe("parado");
    expect(p.erroId).toBe("a");
    audio.falharNoPlay = new DOMException("x", "NotSupportedError");
    await p.tocar(meta("b"));
    expect(p.erroId).toBe("b");
    expect(URL.revokeObjectURL).toHaveBeenCalled();
  });

  it("o AbortError de um play() interrompido não vira erro", async () => {
    audio.falharNoPlay = new DOMException("x", "AbortError");
    await p.tocar(meta("a"));
    expect(p.erroId).toBeNull();
  });

  it("o fim da gravação some com o miniplayer e solta a URL", async () => {
    await p.tocar(meta("a"));
    audio.dispatchEvent(new Event("ended"));
    expect(p.atual).toBeNull();
    expect(p.estado).toBe("parado");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:fake/1");
    expect(audio.load).toHaveBeenCalled();
  });

  it("duração infinita (WebM sem duração): usa meta.segundos e o truque ignora os eventos falsos", async () => {
    await tocarWebmSemDuracao();
    expect(audio.currentTime).toBe(1e101);
    expect(p.duracao).toBe(7);
    // o motor dispara timeupdate e pause falsos durante o truque
    audio.currentTime = 3000;
    audio.dispatchEvent(new Event("pause"));
    expect(p.estado).toBe("tocando");
    audio.dispatchEvent(new Event("timeupdate")); // sai do ponto absurdo: volta ao começo
    expect(audio.currentTime).toBe(0);
    expect(p.decorrido).toBe(0);
    audio.duration = 7.5;
    audio.dispatchEvent(new Event("seeked"));
    audio.dispatchEvent(new Event("timeupdate"));
    expect(p.duracao).toBe(7.5);
    expect(Number.isFinite(p.duracao)).toBe(true);
  });

  it("irPara limita ao intervalo e atualiza o decorrido", async () => {
    await p.tocar(meta("a", 10));
    p.irPara(4);
    expect(audio.currentTime).toBe(4);
    expect(p.decorrido).toBe(4);
    p.irPara(99);
    expect(audio.currentTime).toBe(10);
  });

  it("apagar a que toca (e só ela) para; renomear atualiza o registro", async () => {
    await p.tocar(meta("a"));
    p.pararSeFor(["b"]);
    expect(p.atual?.id).toBe("a");
    const novo = { ...meta("a"), titulo: "Ensaio" };
    p.atualizarMeta(novo);
    expect(p.atual?.titulo).toBe("Ensaio");
    p.pararSeFor(["a"]);
    expect(p.atual).toBeNull();
    expect(p.estado).toBe("parado");
  });

  it("alternar enquanto carrega cancela o carregamento", async () => {
    let soltar!: (b: Blob) => void;
    blob.mockImplementationOnce(() => new Promise<Blob>((ok) => (soltar = ok)));
    const a = p.tocar(meta("a"));
    p.alternar();
    soltar(new Blob(["a"]));
    await a;
    expect(p.atual).toBeNull();
    expect(audio.play).not.toHaveBeenCalled();
  });

  it("pausar durante a correção da duração vale, e um salto pedido nela é aplicado depois", async () => {
    await tocarWebmSemDuracao();
    p.alternar();
    expect(p.estado).toBe("pausado");
    p.irPara(3);
    audio.dispatchEvent(new Event("timeupdate")); // volta ao começo
    audio.duration = 7.5;
    audio.dispatchEvent(new Event("seeked"));
    expect(p.estado).toBe("pausado");
    expect(audio.paused).toBe(true);
    expect(audio.currentTime).toBe(3);
  });

  it("soltar a gravação cancela a correção dela: o timeupdate da próxima não é afetado", async () => {
    await tocarWebmSemDuracao();
    p.parar();
    audio.currentTime = 5;
    audio.dispatchEvent(new Event("timeupdate"));
    expect(audio.currentTime).toBe(5);
  });
});
