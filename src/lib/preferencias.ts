// Preferências do app guardadas no aparelho (localStorage). Tudo é validado ao ler e qualquer falha de armazenamento é ignorada (o app segue com o
// padrão). Ficam em módulos por assunto (voz, painéis abertos, leitura, interruptores e Gravador); este as reexporta, e quem importa daqui não
// percebe a divisão.

export { lerVoz, padrao, salvarVozes, type PrefVoz } from "./preferencias-voz";
export { lerLeitura, lerZoomPartitura, salvarLeitura, salvarZoomPartitura } from "./preferencias-leitura";
export {
  ajustesPadrao,
  cartoesPadrao,
  lerAjustes,
  lerCartoes,
  salvarAjustes,
  salvarCartoes,
  type AjustesAbertos,
  type Cartoes,
} from "./preferencias-paineis";
export {
  lerAvisoGuardada,
  lerCiente,
  lerCliqueNoHino,
  lerContagem,
  lerKaraoke,
  lerManterTela,
  salvarAvisoGuardada,
  salvarCiente,
  salvarCliqueNoHino,
  salvarContagem,
  salvarKaraoke,
  salvarManterTela,
} from "./preferencias-interruptores";
export {
  lerFiltroDeRuido,
  lerUltimoHino,
  limparEscolhaAntigaDoFormato,
  salvarFiltroDeRuido,
  salvarUltimoHino,
} from "./preferencias-gravador";
