// Os hinos de TODOS os pacotes instalados juntos (o hinário principal ou o exemplo, mais os pacotes extras) e de que pacote cada um é. Os números não colidem: o hinário
// principal usa de 1 a 999 e cada pacote extra, a faixa reservada dele (docs/FORMATO.md, "Pacotes extras de hinos"), então o número continua sendo a chave do hino em tudo.
import { biblioteca, type Hino } from "../biblioteca.svelte";
import { extrasInstalados } from "./extras-instalados.svelte";

/** Os hinos do hinário principal (ou do exemplo) seguidos dos dos pacotes extras. */
export const todosOsHinos = (): Hino[] => [...(biblioteca.pacote?.hinario.hinos ?? []), ...extrasInstalados.hinos.map((x) => x.hino)];

/** O pacote extra a que o hino pertence (`id` e nome, para o rótulo), ou `null` se é do hinário principal ou do exemplo. */
export const pacoteDoHino = (numero: number): { id: string; nome: string } | null => {
  const x = extrasInstalados.achar(numero);
  return x && { id: x.id, nome: x.nome };
};

/** O `id` do hinário (principal ou pacote extra) a que o número pertence: a chave de memória por hino (o "Só a minha voz"). */
export const idDoHinarioDe = (numero: number): string | undefined => extrasInstalados.achar(numero)?.id ?? biblioteca.pacote?.hinario.hinario.id;
