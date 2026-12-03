import { describe, expect, it } from "vitest";
import { FORMATOS_PREFERIDOS_IOS, ehIOS, escolherFormato } from "../src/lib/gravador";

describe("formato da gravação no iOS", () => {
  it("no iOS o MP4 vem primeiro; sem ele, o WebM/Opus; o Ogg nunca é tentado", () => {
    expect(escolherFormato(() => true, true)).toBe("audio/mp4");
    expect(escolherFormato((t) => t.startsWith("audio/webm"), true)).toBe("audio/webm;codecs=opus");
    expect(escolherFormato((t) => t.startsWith("audio/ogg"), true)).toBeNull();
    expect(FORMATOS_PREFERIDOS_IOS.some((t) => t.includes("ogg"))).toBe(false);
  });
  it("fora do iOS (Android, desktop) a ordem não muda: Ogg, WebM/Opus, MP4, WebM", () => {
    expect(escolherFormato((t) => t === "audio/mp4" || t === "audio/webm;codecs=opus", false)).toBe("audio/webm;codecs=opus");
    expect(escolherFormato(() => true, false)).toBe("audio/ogg;codecs=opus");
  });
  it("reconhece o iOS pelo user agent e o iPad que se diz Macintosh pelo toque", () => {
    expect(ehIOS({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15" })).toBe(true);
    expect(ehIOS({ userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)" })).toBe(true);
    expect(ehIOS({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", platform: "MacIntel", maxTouchPoints: 5 })).toBe(true);
    expect(ehIOS({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", platform: "MacIntel", maxTouchPoints: 0 })).toBe(false);
    expect(ehIOS({ userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile", platform: "Linux armv8l", maxTouchPoints: 5 })).toBe(false);
    expect(ehIOS(undefined)).toBe(false);
  });
});
