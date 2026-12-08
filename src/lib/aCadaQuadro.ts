/** Chama `fn` a cada quadro de animação; devolve a função que para o laço. */
export function aCadaQuadro(fn: () => void): () => void {
  let id = 0;
  const quadro = () => {
    fn();
    id = requestAnimationFrame(quadro);
  };
  id = requestAnimationFrame(quadro);
  return () => cancelAnimationFrame(id);
}
