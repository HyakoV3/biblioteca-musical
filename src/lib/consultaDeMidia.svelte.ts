/**
 * Acompanha uma consulta de mídia (ex.: "(prefers-reduced-motion: reduce)"): `casa` diz se ela vale agora e muda
 * sozinho pelo evento `change` (girar o celular, mudar a preferência nos Ajustes do sistema com o app aberto).
 * Por padrão começa `false` e é lida no `$effect` (depois da montagem); com `jaNaCriacao` o valor inicial é lido
 * de forma síncrona, já na criação. Sem `matchMedia` (jsdom nos testes) fica `false`.
 * Chamar na inicialização do componente (usa `$effect`).
 */
export function acompanharConsulta(consulta: string, { jaNaCriacao = false } = {}): { readonly casa: boolean } {
  const temMatchMedia = typeof matchMedia === "function";
  let casa = $state(jaNaCriacao && temMatchMedia && matchMedia(consulta).matches);
  $effect(() => {
    if (!temMatchMedia) return;
    const mq = matchMedia(consulta);
    casa = mq.matches;
    const mudou = (e: MediaQueryListEvent) => (casa = e.matches);
    mq.addEventListener("change", mudou);
    return () => mq.removeEventListener("change", mudou);
  });
  return {
    get casa() {
      return casa;
    },
  };
}
