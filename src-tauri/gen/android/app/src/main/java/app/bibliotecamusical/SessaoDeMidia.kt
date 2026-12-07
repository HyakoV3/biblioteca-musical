package app.bibliotecamusical

import android.content.Context
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.Build
import android.os.SystemClock

/**
 * A `MediaSession` do sistema (sem Media3) do `ServicoAudio` (I-47, etapa 1): dá à notificação o estilo de mídia (controles na tela bloqueada e
 * nas Configurações rápidas) e recebe os botões do fone. Não guarda estado próprio: o JavaScript manda, e `atualizar` só reflete.
 * `alternar(querTocar)` recebe true para o play e false para o pause; `parar` é o stop.
 */
internal class SessaoDeMidia(contexto: Context, alternar: (Boolean) -> Unit, parar: () -> Unit, irPara: (Long) -> Unit, anterior: () -> Unit, proximo: () -> Unit) {
    private val sessao = MediaSession(contexto, "bm-servico")

    init {
        marcarBotoesDoFone()
        sessao.setCallback(BotoesDaSessao(alternar, parar, irPara, anterior, proximo))
    }

    val token: MediaSession.Token
        get() = sessao.sessionToken

    /** Do Android 8 em diante os botões do fone dispensam as flags (que ficaram obsoletas); antes, a sessão precisa declará-las. */
    @Suppress("DEPRECATION")
    private fun marcarBotoesDoFone() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) return
        sessao.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS or MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS)
    }

    /** Reflete o estado atual (título e se há som saindo); sem o botão de alternar (gravação), só o stop vale. */
    fun atualizar(titulo: String) {
        val botoes = botoesDaNotificacao(estadoDoServico())
        val duracao = MidiaDoServico.duracaoMs
        // Durante a GRAVAÇÃO a notificação só tem "Parar": mesmo com um hino ativo nos fones, nada de barra nem de arrastar (e `alternarPelaNotificacao` já a ignora).
        val progresso = !MidiaDoServico.gravando && progressoConhecido(MidiaDoServico.posicaoMs, duracao)
        sessao.setMetadata(metadadosDaSessao(titulo, if (progresso) duracao else null))
        val posicao = if (progresso) posicaoLimitada(MidiaDoServico.posicaoMs, duracao) else PlaybackState.PLAYBACK_POSITION_UNKNOWN
        sessao.setPlaybackState(estadoDaReproducao(acoesDeMidia(botoes, progresso), posicao))
        sessao.isActive = true
    }

    /** O estado da sessão: `posicao` desconhecida (`PLAYBACK_POSITION_UNKNOWN`) é o mesmo que sem progresso. */
    private fun estadoDaReproducao(acoes: Long, posicao: Long): PlaybackState {
        val tocandoAgora = MidiaDoServico.gravando || somSaindo(MidiaDoServico.tocando, MidiaDoServico.metronomo)
        val estado = if (tocandoAgora) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED
        val velocidade = velocidadeDaBarra(posicao != PlaybackState.PLAYBACK_POSITION_UNKNOWN, MidiaDoServico.tocando)
        val quando = if (MidiaDoServico.posicaoEm > 0) MidiaDoServico.posicaoEm else SystemClock.elapsedRealtime()
        return PlaybackState.Builder().setActions(acoes).setState(estado, posicao, velocidade, quando).build()
    }

    fun liberar() {
        sessao.isActive = false
        sessao.release()
    }
}

/** Os botões que a sessão recebe (fone, notificação, barra de progresso) e o que cada um pede ao serviço. */
private class BotoesDaSessao(
    private val alternar: (Boolean) -> Unit,
    private val parar: () -> Unit,
    private val irPara: (Long) -> Unit,
    private val anterior: () -> Unit,
    private val proximo: () -> Unit,
) : MediaSession.Callback() {
    override fun onPlay() = alternar(true)

    override fun onPause() = alternar(false)

    override fun onStop() = parar()

    override fun onSkipToPrevious() = anterior()

    override fun onSkipToNext() = proximo()

    /** Arrastar a bolinha da barra na notificação: o JavaScript salta para esse ponto do hino. */
    override fun onSeekTo(pos: Long) = irPara(pos)
}
