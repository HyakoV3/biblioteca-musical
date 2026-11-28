// O "Qual nota é essa?" está com o microfone aberto? Quem ouve (QualNota) atualiza; o botão "Gravar com este hino" lê (I-49): dois microfones ao mesmo tempo esbarram no WebView.
// Como a tela inicial é desmontada ao abrir um hino, na prática a escuta já terminou ao chegar ao hino; o sinal garante a regra se as duas telas passarem a coexistir.
export const escutaDoMicrofone = $state({ ouvindo: false });
