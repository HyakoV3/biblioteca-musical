// A gravação em curso, UMA para o app todo (ARQ-003, GRV-001). A classe está em `gravacaoEmCursoCiclo.svelte.ts` (o ciclo de vida) e `gravacaoEmCursoEstado.svelte.ts` (o estado); aqui fica a instância
// do app, e a API pública continua aqui: os componentes e os testes importam tudo de `gravacaoEmCurso.svelte`.
import { GravacaoEmCurso } from "./gravacaoEmCursoCiclo.svelte";

export { GravacaoEmCurso };
export { guardarComPrazo, type Dependencias, type OpcoesDeIniciar, type Resultado, type ResultadoDeIniciar, type ResultadoDoGuardar } from "./gravacaoEmCursoDeps";

export const emCurso = new GravacaoEmCurso();
