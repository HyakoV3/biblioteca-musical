import { describe, expect, it } from "vitest";
import { novo, audio } from "./apoio-gravacoes";

describe("gravações guardadas: lotes (I-39)", () => {
  it("apagarVarias tira meta e áudio de todas as pedidas e só delas", async () => {
    const g = novo();
    const a = await g.salvar({ blob: audio(10), tipo: "audio/webm", segundos: 1 });
    const b = await g.salvar({ blob: audio(11), tipo: "audio/webm", segundos: 1 });
    const c = await g.salvar({ blob: audio(12), tipo: "audio/webm", segundos: 1 });
    await g.apagarVarias([a.id, b.id, "fantasma"]);
    expect((await g.listarTodas()).map((m) => m.id)).toEqual([c.id]);
    expect(await g.blob(a.id)).toBeNull();
    expect(await g.blob(b.id)).toBeNull();
    expect((await g.blob(c.id))?.size).toBe(12);
  });

  it("atualizarVarias muda as que existem, pula as que não e devolve só as mudadas", async () => {
    const g = novo();
    const a = await g.salvar({ blob: audio(10), tipo: "audio/webm", segundos: 1 });
    const b = await g.salvar({ blob: audio(11), tipo: "audio/webm", segundos: 1 });
    const feitas = await g.atualizarVarias([a.id, b.id, "fantasma"], { favorita: true });
    expect(feitas.map((m) => m.id).sort()).toEqual([a.id, b.id].sort());
    expect((await g.listarTodas()).every((m) => m.favorita === true)).toBe(true);
    await g.atualizarVarias([a.id], { favorita: false });
    const depois = await g.listarTodas();
    expect(depois.find((m) => m.id === a.id)).not.toHaveProperty("favorita");
    expect(depois.find((m) => m.id === b.id)).toHaveProperty("favorita", true);
    expect(depois).toHaveLength(2); // nenhum registro fantasma
  });

  it("apagar e favoritar em lote ao mesmo tempo não recria o que foi apagado", async () => {
    const g = novo();
    const a = await g.salvar({ blob: audio(10), tipo: "audio/webm", segundos: 1 });
    await Promise.all([g.apagarVarias([a.id]), g.atualizarVarias([a.id], { favorita: true })]);
    expect(await g.listarTodas()).toEqual([]);
  });
});
