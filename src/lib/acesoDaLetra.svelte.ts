import { untrack } from "svelte";
import type { Hino } from "./biblioteca.svelte";
import { acesoNoPonto, mesmoAceso, type Aceso, type Marca } from "./karaoke";
import { aCadaQuadro } from "./aCadaQuadro";
import { rolarAteALinha } from "./karaokeNaTela";
import { reproducao } from "./reproducao.svelte";

/**
 * O karaokê da letra: acende a estrofe da vez, a linha e o trecho (sílaba) que está soando, e leva a tela até a linha. Chamar na inicialização do componente.
 * `ativo` diz se o karaokê da letra vale (ligado, e o hino traz a sincronia); `naAba`, se a aba Letra está à vista (fora dela não gasta nada).
 */
export function usarAcesoDaLetra({ hino, ativo, naAba }: { hino: () => Hino | null; ativo: () => boolean; naAba: () => boolean }): { readonly aceso: Aceso | null } {
  let aceso = $state<Aceso | null>(null);

  // As marcas de cada vez, calculadas uma vez por (passada, estrofe) e guardadas até trocar de hino.
  let marcasPorVez = new Map<string, Marca[]>();
  $effect(() => {
    void hino();
    marcasPorVez = new Map();
  });

  /** Lê onde a música está agora e atualiza o trecho aceso (só mexe no estado se mudou). */
  function atualizar() {
    const h = hino();
    const sinc = h?.sincronia;
    const p = ativo() && h && sinc ? reproducao.ponto(h.numero) : null;
    const novo = p && sinc ? acesoNoPonto(marcasPorVez, sinc, p) : null;
    if (!mesmoAceso(novo, aceso)) aceso = novo;
  }

  // Enquanto toca, lê o relógio do áudio a cada quadro (o `decorrido` do store só anda a cada 200 ms). Parado ou
  // pausado, lê uma vez a cada mudança. Fora da aba Letra não gasta nada.
  $effect(() => {
    const vendo = ativo() && naAba();
    void hino();
    const estado = reproducao.estado;
    void reproducao.atual;
    if (!vendo) {
      untrack(() => (aceso = null));
      return;
    }
    // Pausado, a posição só muda quando a pessoa arrasta a barra: relê então (como a partitura). Tocando, o laço de quadros abaixo já lê o relógio.
    if (estado !== "tocando") {
      void reproducao.decorrido;
      void reproducao.revisaoDoPonto;
    }
    untrack(atualizar);
    if (estado === "tocando") return aCadaQuadro(atualizar);
  });

  // Rola até a linha só quando ela muda e só se não estiver à vista (ver `rolarAteALinha`).
  let ultimaLinha = "";
  $effect(() => {
    const a = aceso;
    const chave = a ? `${a.estrofe}-${a.linha}` : "";
    if (chave === ultimaLinha) return;
    ultimaLinha = chave;
    if (a) return rolarAteALinha(chave);
  });

  return {
    get aceso() {
      return aceso;
    },
  };
}
