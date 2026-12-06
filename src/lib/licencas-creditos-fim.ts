// A segunda metade da lista de créditos de terceiros (`licencas-creditos.ts` a junta à primeira, na mesma ordem).
import type { Credito } from "./licencas-creditos";

export const CREDITOS_DE_CODIGO_E_EXEMPLO: readonly Credito[] = [
  {
    // Os crates do Rust que o app compila dentro do binário (Cargo.toml): leitura do pacote baixado (zip, que a interface manda em base64), do SVG das partituras (roxmltree) e do JSON do hinário (serde). O zip é MIT; os demais, MIT ou Apache 2.0.
    id: "rust",
    nome: "Crates do Rust: zip, roxmltree, base64, serde e serde_json",
    autoria: "Mathijs van de Nes (zip); Yevhenii Reizner (roxmltree); Alice Maz e Marshall Pierce (base64); Erick Tryzelaar e David Tolnay (serde)",
    licenca: "MIT (zip); MIT ou Apache 2.0 (os demais)",
    url: "https://crates.io",
    textos: [
      {
        tipo: "mit",
        direitos:
          "zip: Copyright (c) 2014 Mathijs van de Nes\nroxmltree: Copyright (c) 2018 Yevhenii Reizner\nbase64: Copyright (c) 2025 Alice Maz, Marshall Pierce\nserde: Authors: Erick Tryzelaar, David Tolnay (as declared in the crate, which publishes no copyright line)\nserde_json: the crate declares no author or copyright line",
      },
    ],
  },
  {
    id: "tauri",
    nome: "Tauri e o plugin http",
    autoria: "Tauri Apps Contributors",
    licenca: "MIT ou Apache 2.0",
    url: "https://github.com/tauri-apps/tauri",
    textos: [{ tipo: "mit", direitos: "Copyright (c) 2017 - Present Tauri Apps Contributors" }],
  },
  {
    // Cortesia, não obrigação: o domínio público não exige crédito (docs/licencas-de-terceiros.md, "Pacote de exemplo"). Só consta o que está registrado lá; a harmonização em quatro vozes não tem autor confirmado e não é atribuída a ninguém.
    id: "mutopia",
    nome: "Mutopia Project: edições da música dos 5 hinos do exemplo",
    autoria: "Steve Dunlop (hinos 1 a 4); Peter Chubb (hino 5)",
    licenca: "Public Domain",
    url: "https://www.mutopiaproject.org",
    paginas: [
      "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1237",
      "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1295",
      "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1284",
      "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1283",
      "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=528",
    ],
    textos: [
      {
        tipo: "dominio",
        direitos:
          "Ein' Feste Burg (hymntune), Stille Nacht (hymntune), Nicaea (hymntune), New Britain (hymntune): typeset by Steve Dunlop, 2008.\nOde to Joy: typeset by Peter Chubb, 2009.\nPlaced in the public domain by the typesetters (Mutopia Project: \"Public Domain\").\nWho made the four-part harmonisation of each edition is not confirmed: the Mutopia pages do not credit it.",
      },
    ],
  },
  {
    id: "letras-exemplo",
    nome: "Wikisource: edições das letras dos 5 hinos do exemplo",
    autoria: "Martin Luther; Joseph Mohr; Reginald Heber; John Newton; Friedrich Schiller",
    licenca: "Domínio público",
    url: "https://wikisource.org",
    paginas: [
      "https://de.wikisource.org/wiki/Ein_feste_Burg_ist_unser_Gott",
      "https://de.wikisource.org/wiki/Stille_Nacht!_Heilige_Nacht!_(Gruber_VII)",
      "https://en.wikisource.org/wiki/The_Army_and_Navy_Hymnal/Hymns/Holy,_Holy,_Holy,_Lord_God_Almighty",
      "https://en.wikisource.org/wiki/Olney_Hymns_(1840)/Book_1/Hymn_41",
      "https://de.wikisource.org/wiki/Ode_an_die_Freude",
    ],
    textos: [
      {
        tipo: "dominio",
        direitos:
          "Ein feste Burg ist unser Gott (Martin Luther, 1529): Wikisource (de), Deutsche Gedichte I, Insel 1984.\nStille Nacht! Heilige Nacht! (Joseph Mohr, 1816): Wikisource (de), autograph no. VII by Gruber.\nHoly, Holy, Holy! Lord God Almighty (Reginald Heber, 1826): Wikisource (en), The Army and Navy Hymnal (1920).\nAmazing Grace (John Newton, 1779): Wikisource (en), Olney Hymns (1840), Book I, hymn 41.\nAn die Freude (Friedrich Schiller): Wikisource (de), Gedichte, Zweiter Theil, 1808.\nThe authors are in the public domain; the app uses only their text, not the Wikisource transcription's own license. No translation is used.",
      },
    ],
  },
];
