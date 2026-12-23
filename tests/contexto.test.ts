import { describe, expect, it } from "vitest";
import { acrescentarParte, comPartesTocadas, contextoValido, limparParaMarkdown, linhaDoFiltro, linhasDoContexto, marcarMudanca, montarContexto, resumoDoContexto, textoDoContexto, textoDoEnvio, type Entrada, type ParteTocada } from "../src/lib/contexto";
import { pt } from "../src/lib/i18n/pt";
import { en } from "../src/lib/i18n/en";
import { es } from "../src/lib/i18n/es";

const tr = (d: Record<string, string>) => (c: string, p: Record<string, string | number> = {}) =>
  (d[c] ?? `?${c}`).replace(/\{(\w+)\}/g, (_, k) => String(p[k] ?? `{${k}}`));

const base: Entrada = { fone: true, metronomo: { ligado: false, bpm: 60, compasso: 4 }, hino: null };
const hino = (o: Partial<NonNullable<Entrada["hino"]>> = {}): Entrada["hino"] => ({
  tocando: true,
  numero: 10,
  titulo: "Hino fictício",
  tonalidade: "Si♭ maior",
  transposicao: 0,
  andamento: 69,
  andamentoOriginal: 69,
  parte: "tudo",
  vozes: [
    { nome: "Soprano", muda: false },
    { nome: "Contralto", muda: false },
    { nome: "Tenor", muda: false },
    { nome: "Baixo", muda: false },
  ],
  ...o,
});

describe("montarContexto", () => {
  it("sem fone ou sem nada tocando não há contexto", () => {
    expect(montarContexto({ ...base, fone: false, metronomo: { ligado: true, bpm: 65, compasso: 4 } })).toBeNull();
    expect(montarContexto(base)).toBeNull();
  });
  it("metrônomo simples e composto", () => {
    expect(montarContexto({ ...base, metronomo: { ligado: true, bpm: 65, compasso: 4 } })?.metronomo).toEqual({ bpm: 65, cliques: 4, familia: "simples", tempos: 4 });
    expect(montarContexto({ ...base, metronomo: { ligado: true, bpm: 120, compasso: 6 } })?.metronomo).toEqual({ bpm: 120, cliques: 6, familia: "composto", tempos: 2 });
    expect(montarContexto({ ...base, metronomo: { ligado: true, bpm: 90, compasso: 12 } })?.metronomo?.tempos).toBe(4);
  });
  it("hino: guarda só o andamento original quando difere; vozes mudas viram tocando=false", () => {
    const c = montarContexto({ ...base, hino: hino({ andamento: 60, vozes: [{ nome: "Soprano", muda: false }, { nome: "Contralto", muda: true }] }) })!;
    expect(c.origem).toBe("hino");
    expect(c.hino?.andamentoOriginal).toBe(69);
    expect(c.hino?.vozes).toEqual([{ nome: "Soprano", tocando: true }, { nome: "Contralto", tocando: false }]);
    expect(montarContexto({ ...base, hino: hino() })?.hino).not.toHaveProperty("andamentoOriginal");
  });
  it("o hino tem prioridade sobre o metrônomo", () => {
    expect(montarContexto({ ...base, metronomo: { ligado: true, bpm: 65, compasso: 4 }, hino: hino() })?.origem).toBe("hino");
  });
});

describe("marcarMudanca", () => {
  const a = montarContexto({ ...base, metronomo: { ligado: true, bpm: 65, compasso: 4 } });
  it("igual no fim: sem marca; diferente ou parou: com marca", () => {
    expect(marcarMudanca(a, a)?.mudouDurante).toBeUndefined();
    expect(marcarMudanca(a, montarContexto({ ...base, metronomo: { ligado: true, bpm: 70, compasso: 4 } }))?.mudouDurante).toBe(true);
    expect(marcarMudanca(a, null)?.mudouDurante).toBe(true);
    expect(marcarMudanca(null, a)).toBeNull();
  });
});

describe("contextoValido", () => {
  it("aceita o que o app grava; recusa lixo e versão futura", () => {
    const c = montarContexto({ ...base, hino: hino() });
    expect(contextoValido(c)).toEqual(c);
    expect(contextoValido(null)).toBeNull();
    expect(contextoValido({ v: 99, origem: "hino" })).toBeNull();
    // origem que não é texto (um array de um item vira "hino" ao virar chave) não acha validador
    for (const origem of [["hino"], ["metronomo"], 1, {}, null]) expect(contextoValido({ v: 1, origem, hino: { numero: 1, titulo: "a", andamento: 2, transposicao: 0, parte: "tudo", vozes: [] } })).toBeNull();
    expect(contextoValido({ v: 1, origem: "hino", hino: { numero: "x", vozes: [] } })).toBeNull();
  });
  it("recusa registro malformado, que quebraria o texto (sem título, voz sem nome, tempos fora de 2 a 4)", () => {
    const ok = montarContexto({ ...base, hino: hino() })!;
    expect(contextoValido({ ...ok, hino: { ...ok.hino!, titulo: undefined } })).toBeNull();
    expect(contextoValido({ ...ok, hino: { ...ok.hino!, vozes: [{ tocando: true }] } })).toBeNull();
    expect(contextoValido({ ...ok, hino: { ...ok.hino!, parte: "x" } })).toBeNull();
    const m = montarContexto({ ...base, metronomo: { ligado: true, bpm: 65, compasso: 4 } })!;
    expect(contextoValido({ ...m, metronomo: { ...m.metronomo!, tempos: 5 } })).toBeNull();
    expect(contextoValido({ ...m, metronomo: { ...m.metronomo!, familia: "x" } })).toBeNull();
  });
});

describe("textoDoContexto", () => {
  it("metrônomo simples (pt)", () => {
    const c = montarContexto({ ...base, metronomo: { ligado: true, bpm: 65, compasso: 4 } })!;
    expect(textoDoContexto(c, { t: tr(pt), idioma: "pt" })).toBe("*Gravação com contexto*\n- Com: metrônomo, 65 bpm\n- Compasso: quaternário simples (4 tempos)");
  });
  it("metrônomo composto diz o bpm por clique e por tempo", () => {
    const c = montarContexto({ ...base, metronomo: { ligado: true, bpm: 120, compasso: 6 } })!;
    const t = textoDoContexto(c, { t: tr(pt), idioma: "pt" });
    expect(t).toContain("120 bpm por clique (40 bpm por tempo)");
    expect(t).toContain("binário composto (6 cliques, 2 tempos de 3)");
  });
  it("hino com voz tirada, andamento mudado e transposição (pt)", () => {
    const c = montarContexto({
      ...base,
      hino: hino({ andamento: 60, transposicao: 1, vozes: [{ nome: "Soprano", muda: false }, { nome: "Contralto", muda: true }, { nome: "Tenor", muda: false }, { nome: "Baixo", muda: false }] }),
    })!;
    expect(textoDoContexto(c, { t: tr(pt), idioma: "pt" })).toBe(
      [
        "*Gravação com contexto*",
        '- Com: hino 10, "Hino fictício"',
        "- Vozes no fone: soprano, tenor e baixo _(sem contralto)_",
        "- Andamento: 60 bpm _(original 69)_",
        "- Tom do hino: Si♭ maior",
        "- Transposição: +1 semitom",
      ].join("\n"),
    );
  });
  it("linhas que não se aplicam somem; parte e mudança aparecem", () => {
    const c = marcarMudanca(montarContexto({ ...base, hino: hino({ tonalidade: null, parte: 2, transposicao: -2 }) }), null)!;
    const t = textoDoContexto(c, { t: tr(pt), idioma: "pt" });
    expect(t).not.toContain("Tom do hino");
    expect(t).not.toContain("original");
    expect(t).not.toContain("sem ");
    expect(t).toContain("Transposição: −2 semitons");
    expect(t).toContain("Parte: vez 2");
    expect(t).toContain("_Os valores são do início.");
  });
  it("título sem caracteres de formatação", () => {
    expect(limparParaMarkdown("A *bela* _voz_ ~x~ `y`")).toBe("A bela voz x y");
  });
  it("en e es têm as mesmas chaves que pt (nenhuma sem tradução)", () => {
    const chaves = Object.keys(pt).filter((k) => k.startsWith("ctx.") || k.startsWith("gravador."));
    for (const d of [en, es]) for (const k of chaves) expect(d, k).toHaveProperty([k]);
  });
  it("a nota das vozes fica separada do texto por um espaço, nos 3 idiomas (sem 'soprano(sem')", () => {
    const c = montarContexto({ ...base, hino: hino({ vozes: [{ nome: "Soprano", muda: false }, { nome: "Contralto", muda: true }] }) })!;
    for (const [d, id] of [[pt, "pt"], [en, "en"], [es, "es"]] as const) {
      const texto = textoDoContexto(c, { t: tr(d), idioma: id });
      expect(texto, id).toMatch(/[^\s]+ _\((sem|without|sin) /);
      expect(texto, id).not.toMatch(/[^\s_]_?\((sem|without|sin) /);
    }
  });
  it("en: texto do hino", () => {
    const c = montarContexto({ ...base, hino: hino() })!;
    // o nome da voz vem do hino em português; o texto enviado o diz no idioma da tela (I18N-001)
    expect(textoDoContexto(c, { t: tr(en), idioma: "en" })).toContain("Voices in the headphones: soprano, alto, tenor, and bass");
  });
  it("en e es: a tonalidade segue o idioma e a notação (Si♭ maior → B♭ major, Si♭ mayor)", () => {
    const c = montarContexto({ ...base, hino: hino() })!;
    expect(textoDoContexto(c, { t: tr(en), idioma: "en" })).toContain("Hymn key: B♭ major");
    expect(textoDoContexto(c, { t: tr(es), idioma: "es" })).toContain("Si♭ mayor");
    // com a notação "letras" também em português
    expect(textoDoContexto(c, { t: tr(pt), idioma: "pt", notacao: "letras" })).toContain("Tom do hino: B♭ maior");
  });
  it("es: as vozes saem em espanhol (bajo)", () => {
    const c = montarContexto({ ...base, hino: hino() })!;
    expect(textoDoContexto(c, { t: tr(es), idioma: "es" })).toContain("bajo");
  });
  it("voz com nome fora do padrão fica como está", () => {
    const c = montarContexto({ ...base, hino: hino({ vozes: [{ nome: "Parte I", muda: false }] }) })!;
    expect(textoDoContexto(c, { t: tr(en), idioma: "en" })).toContain("parte i");
  });
  it("en: a parte tocada é 'time', não 'verse' (a vez de cantar, não a estrofe)", () => {
    const c = montarContexto({ ...base, hino: hino({ parte: 2 }) })!;
    expect(textoDoContexto(c, { t: tr(en), idioma: "en" })).toContain("Part: time 2");
  });
});

describe("linhas e resumo do contexto (o card da gravação)", () => {
  const pt_ = tr({ ...pt, "gravador.resumo_hino": "hino {numero}", "gravador.resumo_metronomo": "metrônomo, {bpm} bpm" });
  it("as linhas são as do texto enviado, sem formatação; a nota vai à parte", () => {
    const c = montarContexto({ ...base, hino: hino({ andamento: 60, transposicao: 1, vozes: [{ nome: "Soprano", muda: false }, { nome: "Contralto", muda: true }] }) })!;
    const l = linhasDoContexto(c, pt_, "pt");
    expect(l[0]!.texto).toBe('Com: hino 10, "Hino fictício"');
    expect(l[1]).toEqual({ texto: "Vozes no fone: soprano", nota: "sem contralto" });
    expect(l[2]).toEqual({ texto: "Andamento: 60 bpm", nota: "original 69" });
    expect(l.map((x) => x.texto).join()).not.toMatch(/[*_]/);
    // o Markdown enviado continua igual: as mesmas linhas, com a nota em itálico
    expect(textoDoContexto(c, { t: pt_, idioma: "pt" })).toContain("- Vozes no fone: soprano _(sem contralto)_");
  });
  it("na tela o título e o tom ficam como são; só o texto enviado tira * _ ~ e crase", () => {
    const c = montarContexto({ ...base, hino: hino({ titulo: "Louvor *ao* Senhor_", tonalidade: "Si♭ ~maior~" }) })!;
    const tela = linhasDoContexto(c, pt_, "pt").map((x) => x.texto).join("\n");
    expect(tela).toContain('Louvor *ao* Senhor_');
    expect(tela).toContain("Si♭ ~maior~");
    const enviado = textoDoContexto(c, { t: pt_, idioma: "pt" });
    expect(enviado).toContain("Louvor ao Senhor");
    expect(enviado).not.toContain("*ao*");
    expect(enviado).toContain("Si♭ maior");
  });
  it("sem nenhuma voz tocando o texto diz isso", () => {
    const c = montarContexto({ ...base, hino: hino({ vozes: [{ nome: "Soprano", muda: true }, { nome: "Tenor", muda: true }] }) })!;
    expect(linhasDoContexto(c, pt_, "pt").map((x) => x.texto)).toContain("Vozes no fone: nenhuma (todas silenciadas)");
  });
  it("o resumo de uma linha: hino com andamento e transposição, ou metrônomo", () => {
    expect(resumoDoContexto(montarContexto({ ...base, hino: hino({ andamento: 60, transposicao: 1 }) })!, pt_)).toBe("hino 10 · 60 bpm · +1 semitom");
    expect(resumoDoContexto(montarContexto({ ...base, hino: hino({ transposicao: -2 }) })!, pt_)).toBe("hino 10 · 69 bpm · −2 semitons");
    expect(resumoDoContexto(montarContexto({ ...base, metronomo: { ligado: true, bpm: 65, compasso: 4 } })!, pt_)).toBe("metrônomo, 65 bpm");
  });
});

describe("partes tocadas durante a gravação", () => {
  const doHino = () => montarContexto({ ...base, hino: hino() })!;

  it("acrescentarParte: ordem da primeira vez; repetida ou nula não muda nada", () => {
    let partes: ParteTocada[] = [];
    for (const p of ["intro", "intro", 1, null, 1, 2, "intro", 3] as (ParteTocada | null)[]) partes = acrescentarParte(partes, p);
    expect(partes).toEqual(["intro", 1, 2, 3]);
    expect(acrescentarParte(partes, 2)).toBe(partes);
  });

  it("comPartesTocadas só vale para o hino tocado inteiro, com partes, e não altera o original", () => {
    const c = doHino();
    const com = comPartesTocadas(c, { partes: ["intro", 1, 2], vezFinal: 2 })!;
    expect(com.hino?.partesTocadas).toEqual(["intro", 1, 2]);
    expect(com.hino?.vezFinal).toBe(2);
    expect(c.hino?.partesTocadas).toBeUndefined();
    expect(comPartesTocadas(c, { partes: [] })).toBe(c);
    expect(comPartesTocadas(null, { partes: [1] })).toBeNull();
    const metro = montarContexto({ ...base, metronomo: { ligado: true, bpm: 65, compasso: 4 } })!;
    expect(comPartesTocadas(metro, { partes: [1] })).toBe(metro);
    const sozinha = montarContexto({ ...base, hino: hino({ parte: 2 }) })!;
    expect(comPartesTocadas(sozinha, { partes: [2] })).toBe(sozinha);
  });

  it("a linha fica abaixo do andamento e acima do tom do hino, com o final no fim", () => {
    const c = comPartesTocadas(doHino(), { partes: ["intro", 1, 2, 3], vezFinal: 3 })!;
    const linhas = linhasDoContexto(c, tr(pt), "pt");
    const textos = linhas.map((l) => JSON.stringify(l));
    const i = textos.findIndex((x) => x.includes("Andamento"));
    expect(textos[i + 1]).toContain("Partes tocadas: introdução, 1ª vez, 2ª vez e final");
    expect(textos[i + 2]).toContain("Tom do hino");
  });

  it("sem final marcado a última vez é uma vez comum; sem partes não há linha", () => {
    const c = comPartesTocadas(doHino(), { partes: [1, 2] })!;
    expect(textoDoContexto(c, { t: tr(pt), idioma: "pt" })).toContain("Partes tocadas: 1ª vez e 2ª vez");
    expect(textoDoContexto(doHino(), { t: tr(pt), idioma: "pt" })).not.toContain("Partes tocadas");
  });

  it("sai nos três idiomas", () => {
    const c = comPartesTocadas(doHino(), { partes: ["intro", 1, 2], vezFinal: 2 })!;
    expect(textoDoContexto(c, { t: tr(pt), idioma: "pt" })).toContain("Partes tocadas: introdução, 1ª vez e final");
    expect(textoDoContexto(c, { t: tr(en), idioma: "en" })).toContain("Parts played: introduction, time 1, and final");
    expect(textoDoContexto(c, { t: tr(es), idioma: "es" })).toContain("Partes tocadas: introducción, 1.ª vez y final");
  });

  it("o aviso de mudança diz só que os valores são do início", () => {
    const c = { ...doHino(), mudouDurante: true };
    expect(textoDoContexto(c, { t: tr(pt), idioma: "pt" })).toContain("Os valores são do início.");
    expect(textoDoContexto(c, { t: tr(en), idioma: "en" })).toContain("The values are from the start.");
    expect(textoDoContexto(c, { t: tr(es), idioma: "es" })).toContain("Los valores son los del inicio.");
  });

  it("a lista não gera falso 'mudou durante' e a validação a aceita ou recusa", () => {
    const inicio = doHino();
    const c = comPartesTocadas(marcarMudanca(inicio, doHino()), { partes: ["intro", 1], vezFinal: 1 })!;
    expect(c.mudouDurante).toBeUndefined();
    expect(contextoValido(JSON.parse(JSON.stringify(c)))?.hino?.partesTocadas).toEqual(["intro", 1]);
    expect(contextoValido({ ...c, hino: { ...c.hino!, partesTocadas: ["intro", "x"] } })).toBeNull();
    expect(contextoValido({ ...c, hino: { ...c.hino!, vezFinal: "2" } })).toBeNull();
    expect(contextoValido(inicio)?.hino?.partesTocadas).toBeUndefined();
  });
});

describe("filtro de ruído na gravação (I-48)", () => {
  const doHino = () => montarContexto({ ...base, hino: hino() })!;

  it("o nome é o de Ajustes (Baixo, Médio, Alto) e sem filtro diz que não há", () => {
    const texto = (f: Parameters<typeof linhaDoFiltro>[0], d = pt) => linhaDoFiltro(f, tr(d)).map((l) => l.texto);
    expect(texto("desligado")).toEqual(["Sem filtro de ruído"]);
    expect(texto("android")).toEqual(["Filtro de ruído: Baixo"]);
    expect(texto("rnnoise")).toEqual(["Filtro de ruído: Médio"]);
    expect(texto("gtcrn")).toEqual(["Filtro de ruído: Alto"]);
    expect(texto("desligado", en)).toEqual(["No noise filter"]);
    expect(texto("rnnoise", en)).toEqual([`Noise filter: ${en["gravador.ruido_rnnoise"]}`]);
    expect(texto("desligado", es)).toEqual(["Sin filtro de ruido"]);
  });

  it("gravação antiga (sem o dado) ou valor estranho não tem a linha", () => {
    expect(linhaDoFiltro(undefined, tr(pt))).toEqual([]);
    expect(linhaDoFiltro("x" as never, tr(pt))).toEqual([]);
  });

  it("o texto enviado traz a linha por último, antes do aviso de mudança; sem filtro o texto não muda", () => {
    const c = { ...doHino(), mudouDurante: true };
    const com = textoDoEnvio(c, tr(pt), "pt", { filtro: "rnnoise" }).split("\n");
    expect(com.slice(-2)).toEqual(["- Filtro de ruído: Médio", "_Os valores são do início._"]);
    expect(textoDoContexto(c, { t: tr(pt), idioma: "pt" })).toBe(textoDoEnvio(c, tr(pt), "pt"));
    expect(textoDoContexto(c, { t: tr(pt), idioma: "pt" })).not.toContain("filtro");
  });
});
