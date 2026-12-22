// Tipos do manifesto dos pacotes de partituras (I-08, I-53). O manifesto (manifesto.json) é gerado por tools/montar-manifesto-partituras.py (repositório de pacotes) e vai
// DENTRO do app: é ele que diz o que cada endereço deve entregar, então o app recusa um arquivo que não bata com o tamanho e o SHA-256
// daqui (docs/pacotes.md). Há um pacote por TOM (instrumento): o desenho muda para a tonalidade escrita do instrumento; o áudio e o
// karaokê são os do hinário em Dó. Um tom sem pacote no manifesto não aparece em Ajustes.

/** Os tons (instrumentos) de que há partitura, na ordem em que a tela os lista. O texto é o mesmo nome de pasta que o Rust aceita (`TONS`, em pacote/tipos.rs). */
export const TONS = ["do", "re", "mib-2s", "fa", "sol", "la", "sib"] as const;
export type Tom = (typeof TONS)[number];
/** O tom das partituras que existiam antes da escolha (e o das embutidas do exemplo). */
export const TOM_PADRAO: Tom = "do";

export const ehTom = (v: unknown): v is Tom => typeof v === "string" && (TONS as readonly string[]).includes(v);

export type PacotePartituras = {
  /** Endereço de download (link público do File Browser ou de um Release do GitHub). Para uma PASTA compartilhada, o servidor devolve a pasta inteira em zip, com o
   *  zip das partituras dentro; se o link for do próprio arquivo, devolve o zip das partituras direto. O app aceita os dois. */
  url: string;
  /** Nome do zip das partituras (o que `montar-pacote.py` (repositório de pacotes) gera), por exemplo "partituras-sib-b31cec3e.zip" (o nome leva os 8 primeiros caracteres do SHA-256). */
  arquivo: string;
  /** Tamanho exato desse zip, em bytes. */
  bytes: number;
  /** SHA-256 desse zip. */
  sha256: string;
};

/** Um pacote do manifesto, com o tom a que pertence. */
export type PacoteDoTom = PacotePartituras & { tom: Tom };

/** O manifesto das partituras: um pacote por tom. */
export type ManifestoPartituras = { versao: number; pacotes: PacoteDoTom[] };

/** O manifesto de UM pacote (versão 1), que é o do hinário baixado: `pacote` é null enquanto não há um publicado. */
export type ManifestoDeUmPacote = { versao: number; pacote: PacotePartituras | null };

/** Os hinos com partitura instalada, por tom (o que o Rust devolve em `Pacote.partituras`). Um tom sem partitura não aparece. */
export type PartiturasInstaladas = Partial<Record<Tom, number[]>>;
