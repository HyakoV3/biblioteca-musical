import { describe, expect, it } from "vitest";
import { linhasDoEstado, textoDoEstado, type DadosDoEstado } from "../src/lib/estadoDoApp";

const t = ((c: string, p?: Record<string, string | number>) => (p ? `${c}${JSON.stringify(p)}` : c)) as never;
const plural = (base: string, n: number) => `${base}#${n}`;
const p = plural as never;

const base: DadosDoEstado = {
  versao: "0.3.36",
  commit: "abc1234",
  hinario: { id: "24d768fa", nome: "Hinário 5", hinos: 480 },
  hinarioDoApk: "24d768fadcf7b2618a25844ed1e20eee01ef23a1627bd06bc1be1f7e17d73322",
  tons: [{ nome: "Dó", partituras: 480, versao: "1234567890abcdef", desatualizado: true }],
  embutidas: false,
  sons: { instalados: 1, total: 2 },
  nivel: "leve",
  idioma: "pt",
  erro: null,
};
const valor = (d: DadosDoEstado, rotulo: string) => linhasDoEstado({ t, plural: p }, d).find((l) => l.rotulo === rotulo)?.valor;

describe("estado do app (I-27)", () => {
  it("diz o nível de qualidade do som (I-69)", () => {
    expect(valor(base, "estado.qualidade_som")).toBe("leve.nivel.leve");
    expect(valor({ ...base, nivel: "alto" }, "estado.qualidade_som")).toBe("leve.nivel.alto");
  });
  it("junta versão, commit, hinário e partituras", () => {
    expect(valor(base, "estado.versao")).toBe("0.3.36 (abc1234)");
    expect(valor(base, "estado.hinario")).toBe("Hinário 5 (24d768fa) · plural.hinos#480");
    expect(valor(base, "estado.hinario_apk")).toBe("24d768fa");
    expect(valor(base, "estado.partituras")).toBe('Dó: plural.partituras#480 · estado.pacote{"v":"12345678"} · estado.atualizacao');
  });
  it("sem hinário instalado mostra o exemplo; as partituras são embutidas", () => {
    const d = { ...base, hinario: null, embutidas: true, tons: [{ nome: "Dó", partituras: 5, versao: null, desatualizado: false }] };
    expect(valor(d, "estado.hinario")).toBe("ajustes.hinario_exemplo");
    expect(valor(d, "estado.partituras")).toBe("Dó: plural.partituras#5 · estado.embutidas");
  });
  it("sem partituras, sem manifesto e sem registro de versão", () => {
    expect(valor({ ...base, tons: [], hinarioDoApk: null }, "estado.partituras")).toBe("estado.nenhuma");
    expect(valor({ ...base, tons: [], hinarioDoApk: null }, "estado.hinario_apk")).toBe("estado.nenhum");
    expect(valor({ ...base, tons: [{ nome: "Ré", partituras: 1, versao: null, desatualizado: false }] }, "estado.partituras")).toContain("estado.pacote_sem_registro");
  });
  it("o erro só aparece quando existe, e o texto copiado leva uma linha por item", () => {
    expect(valor(base, "estado.erro")).toBeUndefined();
    const linhas = linhasDoEstado({ t, plural: p }, { ...base, erro: "falhou" });
    expect(valor({ ...base, erro: "falhou" }, "estado.erro")).toBe("falhou");
    const texto = textoDoEstado(t, linhas).split("\n");
    expect(texto[0]).toBe("estado.titulo_relato");
    expect(texto).toHaveLength(linhas.length + 1);
    expect(texto[1]).toBe("estado.versao: 0.3.36 (abc1234)");
  });
});
