package app.bibliotecamusical

import android.media.MediaMetadata
import android.media.session.PlaybackState

/** O que o serviço está segurando agora (um retrato dos campos de `ServicoAudio`), para as funções puras abaixo decidirem sem tocar no serviço. */
internal data class EstadoDoServico(val gravando: Boolean, val tocando: Boolean, val metronomo: Boolean, val pausado: Boolean, val hino: Boolean = false, val anterior: Boolean = false, val proximo: Boolean = false)

/** Lê o estado atual do `ServicoAudio`. */
internal fun estadoDoServico() = EstadoDoServico(MidiaDoServico.gravando, MidiaDoServico.tocando, MidiaDoServico.metronomo, MidiaDoServico.pausadoAlgum(), MidiaDoServico.tocando || MidiaDoServico.hinoPausado, MidiaDoServico.temAnterior, MidiaDoServico.temProximo)

/** Os botões que a notificação pode ter: alternar (tocar ou pausar) e parar. */
internal enum class BotaoMidia { ANTERIOR, ALTERNAR, PROXIMO, PARAR }

/** O que a notificação diz que o serviço está fazendo (escolhe o texto da segunda linha). */
internal enum class Situacao { GRAVANDO, TOCANDO, METRONOMO, PAUSADO }

/**
 * Funções puras (sem Android) que decidem o que a notificação de mídia mostra em cada estado. A gravação não é mídia: tem só "Parar".
 * Hino e metrônomo, tocando ou pausados, têm "Tocar ou Pausar" e "Parar". Só o CI compila isto (Kotlin não compila no ambiente local).
 */
internal fun botoesDaNotificacao(estado: EstadoDoServico): List<BotaoMidia> {
    if (estado.gravando || !(estado.tocando || estado.metronomo || estado.pausado)) return listOf(BotaoMidia.PARAR)
    // Anterior e seguinte só no hino (na ordem da lista) e só se há vizinho; o metrônomo tem só tocar ou pausar.
    val navega = estado.hino && !estado.metronomo
    return listOfNotNull(
        BotaoMidia.ANTERIOR.takeIf { navega && estado.anterior },
        BotaoMidia.ALTERNAR,
        BotaoMidia.PROXIMO.takeIf { navega && estado.proximo },
        BotaoMidia.PARAR,
    )
}

/** Há som saindo agora (hino ou metrônomo)? */
internal fun somSaindo(tocando: Boolean, metronomo: Boolean): Boolean = tocando || metronomo

internal fun situacaoDoServico(estado: EstadoDoServico): Situacao =
    if (estado.gravando) Situacao.GRAVANDO else if (estado.tocando) Situacao.TOCANDO else if (estado.metronomo) Situacao.METRONOMO else if (estado.pausado) Situacao.PAUSADO else Situacao.TOCANDO

/** A barra de progresso da notificação só vale com posição e duração conhecidas (só o hino as tem; a gravação e o metrônomo não): sem isso o Android a esconde ou a deixa parada. */
internal fun progressoConhecido(posicaoMs: Long, duracaoMs: Long): Boolean = posicaoMs >= 0 && duracaoMs > 0

/** A posição de partida da barra, sempre dentro do hino: nunca negativa nem além da duração (a barra do Android estranha valores fora disso). */
internal fun posicaoLimitada(posicaoMs: Long, duracaoMs: Long): Long = posicaoMs.coerceIn(0L, maxOf(duracaoMs, 0L))

/** A bolinha da barra só anda com o HINO tocando: um hino pausado (mesmo com a gravação ou o metrônomo soando) fica parado. */
internal fun velocidadeDaBarra(progresso: Boolean, hinoTocando: Boolean): Float = if (progresso && hinoTocando) 1f else 0f

private const val ACOES_DE_MIDIA = PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_PLAY_PAUSE or PlaybackState.ACTION_STOP

/** As ações da sessão: sem o botão de alternar (gravação) só o stop vale; arrastar a barra só vale com o progresso conhecido (o hino): no metrônomo não há para onde ir. */
internal fun acoesDeMidia(botoes: List<BotaoMidia>, progresso: Boolean): Long {
    val base = if (BotaoMidia.ALTERNAR in botoes) ACOES_DE_MIDIA else PlaybackState.ACTION_STOP
    val anterior = acaoSe(BotaoMidia.ANTERIOR in botoes, PlaybackState.ACTION_SKIP_TO_PREVIOUS)
    val proximo = acaoSe(BotaoMidia.PROXIMO in botoes, PlaybackState.ACTION_SKIP_TO_NEXT) // o duplo toque do fone chega como "próximo"
    return base or anterior or proximo or acaoSe(progresso, PlaybackState.ACTION_SEEK_TO)
}

/** A ação, se a condição vale; senão nenhuma (0). */
private fun acaoSe(condicao: Boolean, acao: Long): Long = if (condicao) acao else 0L

/** Os metadados da sessão: o título e, só com o progresso conhecido (`duracao` não nulo), a duração. */
internal fun metadadosDaSessao(titulo: String, duracao: Long?): MediaMetadata {
    val metadados = MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, titulo)
    // Sem a duração o Android não desenha o fim da barra; com ela e com o estado "tocando" ele mesmo faz a bolinha andar a partir da posição e do instante em que ela valia.
    if (duracao != null) metadados.putLong(MediaMetadata.METADATA_KEY_DURATION, duracao)
    return metadados.build()
}
