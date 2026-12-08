// Definidos em vite.config.js na hora do build (versão do package.json e commit do git).
declare const __APP_VERSAO__: string;
declare const __APP_COMMIT__: string;
// O nível interno (1 a 12) do Médio e do Alto (I-51), como veio do ambiente na compilação (texto cru, validado em `filtroDeRuido.ts`).
declare const __RUIDO_NIVEL_RNNOISE__: string;
declare const __RUIDO_NIVEL_GTCRN__: string;
