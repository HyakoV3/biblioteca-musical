// Estado compartilhado da biblioteca: o conteúdo carregado e a busca sobrevivem à navegação entre
// telas (assim voltar do hino devolve a lista como estava) e o Rust é chamado uma vez só.
import { Channel, invoke } from "@tauri-apps/api/core";
import type { Sincronia } from "./karaoke";
import type { PartiturasInstaladas, Tom } from "./partituras/tipos";
import { LIMITE_ZIP_BYTES, bytesParaBase64 } from "./pacote";
import type { Voz } from "./sintetizador";
import { extrasInstalados } from "./hinario/extras-instalados.svelte";
import type { Titulos } from "./titulo";

/** A avaliação de direitos de uma obra (campo `risco` de `creditos`). */
export type Risco = "baixo" | "medio" | "alto";

/** Procedência de uma obra (hinos de pacotes extras): quem fez a letra, a música e a tradução, a edição, a licença e o risco avaliado. Tudo opcional. */
export type Creditos = { letra?: string | null; musica?: string | null; traducao?: string | null; edicao?: string | null; licenca?: string | null; risco?: Risco | null };

export type Hino = {
  numero: number;
  titulo: string;
  /** O nome do hino em outros idiomas da interface (opcional; `titulo` é o padrão e a reserva). */
  titulos?: Titulos | null;
  autoria?: string | null;
  /** Procedência da obra (opcional; docs/FORMATO.md, "Pacotes extras de hinos"). */
  creditos?: Creditos | null;
  tonalidade?: string | null;
  letra: string[];
  partitura?: string | null;
  andamento?: number | null;
  /** Uma passada normal do hino. */
  vozes: Voz[];
  /** Última passada, quando o hino tem final (mesmas vozes, na mesma ordem). */
  final?: { vozes: Voz[] } | null;
  /** Do começo até o fim da nota marcada com "*" (mesmas vozes, na mesma ordem). */
  introducao?: { vozes: Voz[] } | null;
  /** Tempo de cada sílaba da letra, para o karaokê (opcional). */
  sincronia?: Sincronia | null;
  /** Em que instante cada compasso da partitura começa, em cada fluxo de notas, para destacá-lo na partitura (opcional). */
  compassos?: Compassos | null;
  /** Fórmula de compasso `[numerador, denominador]` (a 1ª escrita), só para o clique e a contagem tratarem os compostos 6/8, 9/8 e 12/8 (opcional). */
  formula?: [number, number] | null;
};

/** `[inicio_em_batidas, indice_do_compasso]`: o índice conta os compassos escritos da partitura, a partir de 0 (a ordem dos `g.measure` do SVG). */
export type InicioDeCompasso = [number, number];
/** Os compassos de cada fluxo de notas; o tempo está na régua do próprio fluxo (a mesma das notas). */
export type Compassos = { normal: InicioDeCompasso[]; final?: InicioDeCompasso[] | null; introducao?: InicioDeCompasso[] | null };

export type Pacote = {
  hinario: { versao: number; hinario: { id: string; nome: string; idioma?: string | null; faixa?: [number, number] | null; licenca?: string | null; numerado?: boolean | null }; hinos: Hino[] };
  exemplo: boolean;
  /** Por tom (instrumento), os números dos hinos com partitura (SVG) importada, em ordem. Vazio sem nenhum pacote .zip importado. */
  partituras: PartiturasInstaladas;
  /** Por que as partituras não puderam ser listadas (pasta ilegível), em erro do Rust (JSON de códigos); o hinário abre mesmo assim, sem partituras. */
  partituras_erro?: string | null;
};

/** Uma partitura do .zip que não entrou (não passou na verificação do SVG) e o motivo, em texto do Rust. */
export type Recusada = { numero: number; motivo: string };

/** Resposta da importação de um pacote .zip. */
export type Importacao = { pacote: Pacote; partituras: number; recusadas: Recusada[] };

// `$state.raw`: o pacote (480 hinos com vozes, sincronia e compassos, ~4 MB) só é trocado inteiro em `definir()`, nunca alterado por dentro. Com `$state` profundo cada objeto e array lido virava um proxy (milhares na busca e ao tocar): CPU e memória à toa.
let pacote = $state.raw<Pacote | null>(null);
let erro = $state("");
let busca = $state("");
let carregando = false;

/** Todo pacote novo vindo do Rust passa por aqui: um pacote que chegou é a prova de que a carga funciona, então o erro antigo (que trocaria a lista por "tentar de novo") some. */
function definir(novo: Pacote): Pacote {
  pacote = novo;
  erro = "";
  return novo;
}

export const biblioteca = {
  get pacote() {
    return pacote;
  },
  get erro() {
    return erro;
  },
  get busca() {
    return busca;
  },
  set busca(v: string) {
    busca = v;
  },

  /** Carrega uma vez; chamar de novo só tenta outra vez se a anterior falhou. */
  async carregar() {
    if (pacote || carregando) return;
    carregando = true;
    erro = "";
    try {
      definir(await invoke<Pacote>("carregar_hinario"));
    } catch (e) {
      erro = String(e);
    } finally {
      carregando = false;
    }
  },

  /** Lança erro (texto vindo do Rust) se o arquivo for inválido; o conteúdo atual não muda. */
  async importar(json: string) {
    const novo = definir(await invoke<Pacote>("importar_hinario", { json }));
    busca = "";
    return novo;
  },

  /** Instala o pacote de partituras de um tom (zip só com os SVG, já baixado e conferido). Os bytes vão em **base64** (texto): corpo binário não chega
   *  ao Rust no Android. Lança erro (texto do Rust) se o pacote for recusado; o conteúdo atual não muda. */
  async importarPartituras(bytes: Uint8Array, { tom, pacote: idDoPacote, aoProgredir }: { tom: Tom; pacote?: string; aoProgredir?: (fracao: number) => void }) {
    if (bytes.length > LIMITE_ZIP_BYTES) throw JSON.stringify(["zip_grande_demais"]); // o mesmo erro do Rust, sem montar o texto
    // O Rust avisa quantas partituras já foram tratadas (o canal é o jeito do Tauri de mandar eventos durante um comando).
    const canal = new Channel<{ feito: number; total: number }>();
    // As mensagens do canal e o retorno do `invoke` seguem caminhos diferentes: uma mensagem pode chegar DEPOIS de a chamada terminar. Passado o fim,
    // elas são ignoradas, para não religar a fase "instalando" depois de o chamador já ter voltado ao ocioso ou ao erro.
    let ativo = true;
    canal.onmessage = (m) => ativo && aoProgredir?.(m.total > 0 ? m.feito / m.total : 0);
    const r = await invoke<Importacao>("importar_partituras", { pedido: { zip: bytesParaBase64(bytes), tom, pacote: idDoPacote, aoProgresso: canal } }).finally(() => (ativo = false));
    if (!idDoPacote) definir(r.pacote); // as partituras de um pacote extra não trocam o pacote principal da biblioteca
    return r;
  },

  /** Apaga só as partituras de um tom; o hinário e os outros tons ficam. */
  async removerPartituras(tom: Tom) {
    return definir(await invoke<Pacote>("remover_partituras", { tom }));
  },

  /** O SVG (já conferido no Rust) da partitura do hino no tom escolhido, na versão da tela (`paisagem` pede a larga; sem ela no pacote vale o retrato).
   *  Lança erro se o hino não tiver partitura. */
  lerPartitura(numero: number, { paisagem, tom }: { paisagem: boolean; tom: Tom }) {
    const pacote = extrasInstalados.achar(numero)?.id; // a partitura de um hino de pacote extra fica na pasta dele
    return invoke<string>("ler_partitura", { pedido: { numero, paisagem, tom, pacote } });
  },

  async remover() {
    const novo = definir(await invoke<Pacote>("remover_conteudo"));
    busca = "";
    return novo;
  },

  hino(numero: number): Hino | null {
    return pacote?.hinario.hinos.find((h) => h.numero === numero) ?? extrasInstalados.achar(numero)?.hino ?? null; // os números não colidem: cada pacote extra tem a faixa dele
  },
};
