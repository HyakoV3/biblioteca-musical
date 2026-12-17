# Funcionalidades em detalhe

Lista completa do que o app faz. O [`README.md`](../README.md) traz só um resumo; este arquivo guarda o detalhe (em português). Os textos em inglês e espanhol da interface estão em [`TRADUCOES.md`](TRADUCOES.md).

- **Ouvir:** o hino todo (introdução, cada vez da letra e o final, com pausa entre as partes) ou só uma parte. A parte
  que está soando fica em destaque. Pausar, trocar o andamento, o tom ou o instrumento e continuar do mesmo ponto. No hino todo,
  os botões **Parte anterior** e **Próxima parte** (no miniplayer e no player) pulam uma parte inteira, como num player de música.
  **Repetir um trecho:** no player, "Marcar início" e "Marcar fim" (ajustados ao compasso quando a partitura tem compassos) fazem o
  trecho repetir sem emenda até "Desligar repetição"; a barra mostra a faixa do trecho, e o miniplayer, a faixa e o ícone de repetir.
  Buscar fora do trecho desliga a repetição (com aviso). Não existe durante a gravação.
- **Vozes:** volume próprio, silenciar e escolher o instrumento de cada voz (órgãos, flauta, clarinete, trompete,
  sax, trombone, tuba, cordas e outros). Com o card fechado, as letras S, C, T, B (em inglês S, A, T, B) mostram quais
  vozes estão ligadas (cheias) e quais não (só contorno, tracejadas e riscadas).
- **Só a minha voz:** um toque numa voz a destaca (as outras ficam baixas, a 25%) ou a tira, conforme o modo; outro toque volta ao
  conjunto. Vale na hora, também tocando, e fica lembrado para cada hino (até 200 hinos); não muda o que vale para os outros hinos.
- **Andamento** de 1 em 1 e de 5 em 5 bpm, e **transposição** em semitons.
- **Sons gravados (opcional):** por padrão o som é sintetizado no aparelho. Em Ajustes dá para baixar um pacote de
  instrumentos gravados (GeneralUser GS, de S. Christian Collins, com licença própria que permite redistribuir; ver [`docs/licencas-de-terceiros.md`](licencas-de-terceiros.md)), conferido por SHA-256 e usado offline depois. O pacote não está no
  repositório nem no app. Detalhes em [`docs/pacote-de-sons.md`](pacote-de-sons.md).
- **Lista de hinos** com busca por número, título, autoria, verso ou tom; o **último hino aberto** fica marcado e há o atalho **Continuar de onde parou**.
- **Letra** com as estrofes (o coro e o final em negrito), em abas na parte de baixo da tela (ao lado, com o celular deitado), com o **karaokê** acendendo cada sílaba.
- **Partitura** de cada hino (opcional, baixada em Ajustes), com o compasso e a nota que está soando em destaque.
- **Afinador:** dá o tom (Lá 440 ou outra nota, com temporizador), lembra as últimas notas usadas e, em "Qual nota é essa?", ouve o microfone e diz a nota que você toca, com os cents e as vizinhas (e a nota que se lê em instrumentos que transpõem, como o trompete em Si♭).
- **Gravador:** grava a sua voz ou o seu instrumento (segue gravando com a tela bloqueada; a escolha **Reduzir ruído** (Desligado, Baixo, Médio ou Alto: o filtro do Android, o RNNoise e o GTCRN, que rodam no próprio aparelho; o Médio e o Alto devolvem uma parte do som original, para abafar menos as notas longas, I-51) vem desligada por padrão), guarda no aparelho, deixa achar, filtrar, renomear e favoritar as gravações (e selecionar várias para apagar ou favoritar, e, em **Ajustes → Gravação**, liberar espaço apagando as mais antigas), e compartilha pela folha do sistema. A gravação sai como **Ogg/Opus (`.ogg`)**, que o WhatsApp e o Telegram aceitam como áudio ([`docs/archive/ideia-enviar-audio-por-app.md`](archive/ideia-enviar-audio-por-app.md)). Com fone, dá para gravar ouvindo um hino ou o metrônomo, e a gravação guarda um **contexto** (o que tocava, as **partes do hino por que passou**, introdução, 1ª vez, 2ª vez e final, e o **filtro de ruído que valeu**), que aparece no card e vai no texto enviado ([`docs/archive/ideia-gravacao-com-contexto.md`](archive/ideia-gravacao-com-contexto.md)).
- **Metrônomo:** de 30 a 240 bpm, compassos simples (2, 3, 4) e compostos (6, 9, 12), pêndulo que vai e volta; segue com a tela bloqueada e lembra os últimos usados.
- **Saída de áudio:** em Ajustes, a saída em uso (alto-falante, fone com fio, USB-C ou Bluetooth) e quatro modos, **Automático e buffer alto, médio e baixo**, guardados por saída, com as medidas do que valeu, para quem ouve estalos no fone ([`docs/saida-de-audio.md`](saida-de-audio.md)). No fim do cartão, o atalho **"Ainda com estalos? Diagnóstico de som"** abre o cartão de baixo, que mede o som com um teste.
- **Diagnóstico de som:** em Ajustes, um teste que toca bipes, um trecho do soprano e, pela caixinha, as notas Lá3 a Lá6 que o próprio app grava e confere com o detector do Afinador; diz se o som chega ao microfone e mede a saída em uso, a memória do aparelho (RAM total em faixas, a livre no pior momento, a do app e a queda da RAM livre durante o teste, que também pega a WebView) e gera um relatório para compartilhar. Num lugar barulhento, um resultado negativo vira "inconclusivo", mas um som detectado vale.
- **Qualidade do som:** em Ajustes, um seletor de 4 níveis para o som do hino: **Levíssimo** (16 kHz, tudo sintetizado), **Leve** (24 kHz e até 2 vozes com instrumento gravado; o **padrão**), **Médio** (32 kHz, até 3 vozes) e **Alto** (taxa do aparelho, todas as vozes gravadas). Nível menor pesa menos e muda o timbre (16 kHz corta o brilho acima de 8 kHz); vale no próximo agendamento do hino. Em aparelho com até 2 GB de RAM (quando o sistema informa) o app **sugere** o Levíssimo, sem mudar sozinho. Quem tinha o modo leve ligado fica no Leve. O Gravador, o Afinador, o metrônomo e o Diagnóstico não mudam (o Diagnóstico só informa o nível). Taxas e limites são palpites a conferir de ouvido.
- **Aviso de gravação guardada:** em Ajustes → Gravação, um interruptor liga ou desliga o aviso "Gravação guardada · Ver no Gravador" que aparece ao parar a gravação na tela do hino (padrão: ligado, lembrado entre aberturas). O próprio aviso tem o botão "Não avisar mais", que desliga a opção. Desligado, só o aviso visual some: o leitor de tela continua anunciando que a gravação foi guardada.
- **Tela ligada:** um botão na tela do hino (o olho) mantém a tela acesa enquanto o hino toca.
- **Aparência:** modo automático, claro, escuro ou alto contraste, combinado com três estilos de cor (Normal, Pergaminho e Marinho e
  ouro), com contraste conferido ([`docs/design-tokens.md`](design-tokens.md)). No mesmo cartão, a seção **Botão de troca rápida** escolhe o lado e a altura do botão que leva do hino ao Gravador.
- **Notas e oitavas:** em Ajustes, os nomes das notas (Dó, Ré, Mi… ou C, D, E…; o Automático segue o idioma) e a numeração das oitavas (Lá4 ou Lá3 = 440 Hz), usados no Afinador e na tonalidade dos hinos. O cartão fechado mostra a escolha em uso ("Dó, Ré, Mi · Dó4").
- **Ajustes, um assunto por cartão:** Idioma, Notas e oitavas, Aparência, Conteúdo, Saída de áudio, Diagnóstico de som, Modo leve, Gravação, Versão e estado, Sobre e Créditos e licenças; um aberto por vez.
- Interface em português, espanhol e inglês, pronta para novos idiomas ([`docs/TRADUCOES.md`](TRADUCOES.md)).
- Acessibilidade: alvos de toque de pelo menos 44 px, contraste conferido, respeito a "reduzir movimento".
