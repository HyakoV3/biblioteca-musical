// O texto (chave do dicionário) de cada motivo pelo qual o microfone não abriu: o Gravador e o botão "Gravar com este hino" mostram o mesmo aviso.
import type { MotivoDoErro } from "./gravador";
import type { i18n } from "./i18n/index.svelte";

export const textoDoErroDeGravar: Record<MotivoDoErro, Parameters<typeof i18n.t>[0]> = {
  negada: "gravador.erro_negada",
  sem_microfone: "gravador.erro_sem_microfone",
  indisponivel: "gravador.erro_indisponivel",
  falhou: "gravador.erro_falhou",
};
