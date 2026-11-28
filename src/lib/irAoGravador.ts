// Leva à tela inicial já na aba Gravador (I-49): o botão "Gravador" do hino e o "Ver no Gravador" de depois de gravar.
import { goto } from "$app/navigation";
import { inicio } from "./inicio.svelte";

export function irAoGravador(): void {
  const anterior = inicio.aba;
  inicio.aba = "gravador";
  // Se a navegação falhar, a pessoa continua no hino: a aba da tela inicial volta ao que era.
  goto("/").catch(() => {
    inicio.aba = anterior;
  });
}
