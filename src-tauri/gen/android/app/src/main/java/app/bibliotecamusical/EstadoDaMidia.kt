package app.bibliotecamusical

/** O que o serviço está segurando agora (um retrato dos campos de `ServicoAudio`), para as funções puras abaixo decidirem sem tocar no serviço. */
internal data class EstadoDoServico(val gravando: Boolean, val tocando: Boolean, val metronomo: Boolean, val pausado: Boolean)

/** Lê o estado atual do `ServicoAudio`. */
internal fun estadoDoServico() = EstadoDoServico(ServicoAudio.gravando, ServicoAudio.tocando, ServicoAudio.metronomo, ServicoAudio.pausadoAlgum())

/** Os botões que a notificação pode ter: alternar (tocar ou pausar) e parar. */
internal enum class BotaoMidia { ALTERNAR, PARAR }

/** O que a notificação diz que o serviço está fazendo (escolhe o texto da segunda linha). */
internal enum class Situacao { GRAVANDO, TOCANDO, METRONOMO, PAUSADO }

/**
 * Funções puras (sem Android) que decidem o que a notificação de mídia mostra em cada estado. A gravação não é mídia: tem só "Parar".
 * Hino e metrônomo, tocando ou pausados, têm "Tocar ou Pausar" e "Parar". Só o CI compila isto (Kotlin não compila no ambiente local).
 */
internal fun botoesDaNotificacao(estado: EstadoDoServico): List<BotaoMidia> =
    if (!estado.gravando && (estado.tocando || estado.metronomo || estado.pausado)) listOf(BotaoMidia.ALTERNAR, BotaoMidia.PARAR) else listOf(BotaoMidia.PARAR)

/** Há som saindo agora (hino ou metrônomo)? */
internal fun somSaindo(tocando: Boolean, metronomo: Boolean): Boolean = tocando || metronomo

internal fun situacaoDoServico(estado: EstadoDoServico): Situacao =
    if (estado.gravando) Situacao.GRAVANDO else if (estado.tocando) Situacao.TOCANDO else if (estado.metronomo) Situacao.METRONOMO else if (estado.pausado) Situacao.PAUSADO else Situacao.TOCANDO

/** A barra de progresso da notificação só vale com posição e duração conhecidas (só o hino as tem; a gravação e o metrônomo não): sem isso o Android a esconde ou a deixa parada. */
internal fun progressoConhecido(posicaoMs: Long, duracaoMs: Long): Boolean = posicaoMs >= 0 && duracaoMs > 0

/** A posição de partida da barra, sempre dentro do hino: nunca negativa nem além da duração (a barra do Android estranha valores fora disso). */
internal fun posicaoLimitada(posicaoMs: Long, duracaoMs: Long): Long = posicaoMs.coerceIn(0L, maxOf(duracaoMs, 0L))

