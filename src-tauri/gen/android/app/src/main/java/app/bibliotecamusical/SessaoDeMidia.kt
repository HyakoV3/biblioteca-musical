package app.bibliotecamusical

import android.content.Context
import android.media.MediaMetadata
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.Build
import android.os.SystemClock

/**
 * A `MediaSession` do sistema (sem Media3) do `ServicoAudio` (I-47, etapa 1): dá à notificação o estilo de mídia (controles na tela bloqueada e
 * nas Configurações rápidas) e recebe os botões do fone. Não guarda estado próprio: o JavaScript manda, e `atualizar` só reflete.
 * `alternar(querTocar)` recebe true para o play e false para o pause; `parar` é o stop.
 */
internal class SessaoDeMidia(contexto: Context, private val alternar: (Boolean) -> Unit, private val parar: () -> Unit, private val irPara: (Long) -> Unit) {
    private val sessao = MediaSession(contexto, "bm-servico")

    init {
        marcarBotoesDoFone()
        sessao.setCallback(object : MediaSession.Callback() {
            override fun onPlay() = alternar(true)

            override fun onPause() = alternar(false)

            override fun onStop() = parar()

            /** Arrastar a bolinha da barra na notificação: o JavaScript salta para esse ponto do hino. */
            override fun onSeekTo(pos: Long) = irPara(pos)
        })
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
        val botoes = botoesDaNotificacao(ServicoAudio.gravando, ServicoAudio.tocando, ServicoAudio.metronomo, ServicoAudio.pausadoAlgum())
        val duracao = ServicoAudio.duracaoMs
        // Durante a GRAVAÇÃO a notificação só tem "Parar": mesmo com um hino ativo nos fones, nada de barra nem de arrastar (e `alternarPelaNotificacao` já a ignora).
        val progresso = !ServicoAudio.gravando && progressoConhecido(ServicoAudio.posicaoMs, duracao)
        // Arrastar a barra só vale com o progresso conhecido (o hino): no metrônomo não há para onde ir.
        val acoes = (if (BotaoMidia.ALTERNAR in botoes) ACOES_DE_MIDIA else PlaybackState.ACTION_STOP) or (if (progresso) PlaybackState.ACTION_SEEK_TO else 0L)
        val tocandoAgora = ServicoAudio.gravando || somSaindo(ServicoAudio.tocando, ServicoAudio.metronomo)
        val estado = if (tocandoAgora) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED
        val metadados = MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, titulo)
        // Sem a duração o Android não desenha o fim da barra; com ela e com o estado "tocando" ele mesmo faz a bolinha andar a partir da posição e do instante em que ela valia.
        if (progresso) metadados.putLong(MediaMetadata.METADATA_KEY_DURATION, duracao)
        sessao.setMetadata(metadados.build())
        val posicao = if (progresso) posicaoLimitada(ServicoAudio.posicaoMs, duracao) else PlaybackState.PLAYBACK_POSITION_UNKNOWN
        // A bolinha só anda com o HINO tocando: um hino pausado (mesmo com a gravação ou o metrônomo soando) fica parado.
        val velocidade = if (progresso && ServicoAudio.tocando) 1f else 0f
        val quando = if (ServicoAudio.posicaoEm > 0) ServicoAudio.posicaoEm else SystemClock.elapsedRealtime()
        sessao.setPlaybackState(PlaybackState.Builder().setActions(acoes).setState(estado, posicao, velocidade, quando).build())
        sessao.isActive = true
    }

    fun liberar() {
        sessao.isActive = false
        sessao.release()
    }

    private companion object {
        const val ACOES_DE_MIDIA = PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_PLAY_PAUSE or PlaybackState.ACTION_STOP
    }
}
