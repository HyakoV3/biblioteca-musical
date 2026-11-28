// Reabre o hino lembrado no mesmo lugar (I-49): é o destino do botão de troca rápida quando a pessoa está no Gravador.
import { goto } from "$app/navigation";
import { lugarDoHino, pedirRetomada } from "./lugarDoHino.svelte";

export function reabrirHino(numero: number): void {
  pedirRetomada();
  // Se a navegação falhar, o pedido de retomada não pode ficar armado (abrir pela lista começa do zero).
  goto(`/hino/${numero}`).catch((erro) => {
    lugarDoHino.retomar = false;
    console.error("reabrirHino: falha ao navegar", erro);
  });
}
