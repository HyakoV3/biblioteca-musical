// Qual versão (SHA-256 do arquivo) do hinário foi instalada neste aparelho, para o botão "Atualizar" (I-25). Mesmo molde de `partituras/versoes.svelte.ts`:
// fica em localStorage; sem armazenamento nada é lembrado e o app supõe o hinário do manifesto embutido.
export const CHAVE_VERSAO_DO_HINARIO = "hinario.versao";

function lerBruto(): string | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(CHAVE_VERSAO_DO_HINARIO);
  } catch {
    return null;
  }
}

function ler(): string | undefined {
  const v = lerBruto();
  return v && /^[0-9a-f]{64}$/.test(v) ? v : undefined;
}

let guardada = $state<string | undefined>(ler());

function guardar(nova: string | undefined) {
  guardada = nova;
  try {
    if (nova === undefined) localStorage.removeItem(CHAVE_VERSAO_DO_HINARIO);
    else localStorage.setItem(CHAVE_VERSAO_DO_HINARIO, nova);
  } catch {
    // sem armazenamento: vale só nesta abertura
  }
}

export const versaoDoHinario = {
  /** O SHA-256 do hinário instalado, ou `undefined` sem registro. */
  get atual() {
    return guardada;
  },
  gravar: (sha256: string) => guardar(sha256.toLowerCase()),
  limpar: () => guardar(undefined),
};
