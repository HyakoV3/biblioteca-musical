package app.bibliotecamusical

/**
 * O que o `ServicoAudio` está segurando e os ganchos entre a ponte, a notificação e o serviço (I-22, I-47): estado compartilhado, estático porque
 * sobrevive à Activity e ao próprio serviço. Ficava no `companion` do `ServicoAudio`, que fugia do limite de tamanho.
 */
object MidiaDoServico {
    /** O hino que toca tem anterior e seguinte na lista (o JavaScript manda); só então a notificação mostra esses botões. */
    @Volatile
    var temAnterior = false

    @Volatile
    var temProximo = false

    /** A segunda linha da notificação com o metrônomo, como "96 bpm · 4/4" (o JavaScript manda; vazio = o texto padrão). */
    @Volatile
    var textoMetronomo = ""

    /**
     * O progresso do HINO para a barra da notificação: posição e duração em milissegundos (`-1` e `0` = desconhecido: gravação, metrônomo, ou o hino ainda sem agendar) e o instante
     * (`elapsedRealtime`) em que a posição valia. O JavaScript manda (`progresso` da ponte) ao começar, pausar, saltar ou mudar o andamento; com o hino tocando, o próprio Android faz a
     * bolinha andar a partir daí (estado "tocando", velocidade 1), mesmo com o app em segundo plano.
     */
    @Volatile
    var posicaoMs: Long = -1

    @Volatile
    var duracaoMs: Long = 0

    @Volatile
    var posicaoEm: Long = 0

    /** A ponte avisa que o progresso mudou: o serviço vivo atualiza só a sessão de mídia, sem refazer a notificação. */
    @Volatile
    var aoMudarProgresso: (() -> Unit)? = null

    /** Esquece o progresso (parou, acabou ou é outro som): a barra volta a ficar escondida. */
    fun esquecerProgresso() {
        posicaoMs = -1
        duracaoMs = 0
    }

    /**
     * `startForegroundService` obriga o serviço a chamar `startForeground` em poucos segundos; se a parada chegasse antes (tocar e pausar logo em
     * seguida), o serviço seria destruído sem tê-lo chamado e o Android derrubaria o app. Então, enquanto o serviço ainda não chegou lá
     * (`aguardandoPrimeiroPlano`), a ponte não o para: só marca `paradaPendente`, e o serviço se encerra sozinho DEPOIS de chamar `startForeground`.
     * Tudo isso roda na thread principal (a ponte passa para ela e `onStartCommand` já roda nela), então não precisa de trava.
     */
    var aguardandoPrimeiroPlano = false
    var paradaPendente = false

    /**
     * O que o serviço está segurando agora: um hino tocando e/ou uma gravação do microfone (Gravador). O serviço só se encerra quando
     * nenhum dos dois precisa dele (ver `PonteServico`). Gravar com a tela bloqueada exige o tipo `microphone`: sem ele o Android corta o
     * microfone do app que sai da tela (a gravação parava em cerca de 30 s).
     */
    @Volatile
    var tocando = false

    @Volatile
    var gravando = false

    /** O metrônomo está ligado (I-20): o clique segue com a tela bloqueada até a pessoa parar. Tipo `mediaPlayback`, wake lock sem limite. */
    @Volatile
    var metronomo = false

    /**
     * Chamado quando o serviço é destruído (o hino acabou, a gravação ou o metrônomo pararam, ou a pessoa tocou em "Parar"): a `MainActivity` o usa para
     * pausar de novo a WebView que ela manteve acordada, se o app ainda estiver em segundo plano.
     */
    @Volatile
    var aoOcioso: (() -> Unit)? = null

    /**
     * Hino ou metrônomo PAUSADOS (I-47): o JavaScript manda o estado, e com um deles pausado o serviço e a notificação ficam, só que sem som
     * (botão "Tocar"). Só o JavaScript os liga (`pausar` da ponte) e eles se apagam ao tocar de novo ou parar.
     */
    @Volatile
    var hinoPausado = false

    @Volatile
    var metronomoPausado = false

    /** Algo de mídia está pausado (a notificação fica, com "Tocar"). */
    fun pausadoAlgum(): Boolean = hinoPausado || metronomoPausado

    /** Título do hino que toca (a notificação o mostra enquanto `tocando`); o da gravação é o nome do app. */
    var tituloAtual = ""

    /** O serviço existe (criado e ainda não destruído): aí um pedido de atualização usa `startService`, que também vale com o app em segundo plano. */
    var ativo = false
}
