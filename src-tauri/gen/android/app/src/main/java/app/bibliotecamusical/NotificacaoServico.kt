package app.bibliotecamusical

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.drawable.Icon
import android.media.session.MediaSession
import android.os.Build

/** A notificação do serviço em primeiro plano (`ServicoAudio`): o canal, o título e o texto conforme o que está ligado, e o botão "Parar". */
internal class NotificacaoServico(private val contexto: Context) {
    /** O título muda com o que o serviço segura: o hino que toca, o metrônomo sozinho ou o nome do app (gravação). */
    fun titulo(): String {
        return if ((ServicoAudio.tocando || ServicoAudio.hinoPausado) && ServicoAudio.tituloAtual.isNotBlank()) {
            ServicoAudio.tituloAtual
        } else if ((ServicoAudio.metronomo || ServicoAudio.metronomoPausado) && !ServicoAudio.gravando) {
            contexto.getString(R.string.notificacao_metronomo_titulo)
        } else {
            contexto.getString(R.string.app_name)
        }
    }

    fun criarCanal() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val gerente = contexto.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (gerente.getNotificationChannel(ServicoAudio.CANAL) != null) return
        // IMPORTANCE_LOW: aparece na barra sem som nem vibração (o som é o do hino).
        val canal = NotificationChannel(ServicoAudio.CANAL, contexto.getString(R.string.canal_reproducao), NotificationManager.IMPORTANCE_LOW)
        canal.setShowBadge(false)
        gerente.createNotificationChannel(canal)
    }

    /** A notificação de mídia (I-47): `MediaStyle` ligado à sessão, com "Tocar ou Pausar" (hino e metrônomo) e "Parar". A gravação só tem "Parar". */
    fun montar(titulo: String, token: MediaSession.Token): Notification {
        val construtor = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(contexto, ServicoAudio.CANAL) else @Suppress("DEPRECATION") Notification.Builder(contexto)
        val botoes = botoesDaNotificacao(estadoDoServico())
        botoes.forEach { construtor.addAction(acao(it)) }
        return construtor
            .setSmallIcon(R.drawable.ic_notificacao)
            .setLargeIcon(Icon.createWithResource(contexto, R.drawable.ic_notificacao_grande)) // claro ou escuro pelo tema do aparelho (drawable-night)
            .setContentTitle(titulo)
            .setContentText(textoDaLinha())
            .setContentIntent(intencaoDeAbrir())
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(Notification.CATEGORY_TRANSPORT)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setStyle(Notification.MediaStyle().setMediaSession(token).setShowActionsInCompactView(*indicesCompactos(botoes)))
            .build()
    }

    /** Na visão recolhida cabem 3 botões: "Parar" e "Tocar ou Pausar" sempre ficam, e o terceiro é o próximo hino (ou o anterior, se não há próximo). */
    private fun indicesCompactos(botoes: List<BotaoMidia>): IntArray {
        val terceiro = if (BotaoMidia.PROXIMO in botoes) BotaoMidia.PROXIMO else BotaoMidia.ANTERIOR
        return botoes.withIndex().filter { it.value == BotaoMidia.ALTERNAR || it.value == BotaoMidia.PARAR || it.value == terceiro }.map { it.index }.toIntArray()
    }

    private fun acao(botao: BotaoMidia): Notification.Action = when (botao) {
        BotaoMidia.ANTERIOR -> criarAcao(Visual(R.drawable.ic_midia_anterior, R.string.notificacao_anterior), intencaoDoServico(3, ServicoAudio.ACAO_ANTERIOR))
        BotaoMidia.PROXIMO -> criarAcao(Visual(R.drawable.ic_midia_proximo, R.string.notificacao_proximo), intencaoDoServico(4, ServicoAudio.ACAO_PROXIMO))
        BotaoMidia.PARAR -> criarAcao(Visual(R.drawable.ic_midia_parar, R.string.notificacao_parar), intencaoDoServico(1, ServicoAudio.ACAO_PARAR))
        BotaoMidia.ALTERNAR ->
            if (somSaindo(ServicoAudio.tocando, ServicoAudio.metronomo)) criarAcao(Visual(R.drawable.ic_midia_pause, R.string.notificacao_pausar), intencaoDoServico(2, ServicoAudio.ACAO_ALTERNAR))
            else criarAcao(Visual(R.drawable.ic_midia_play, R.string.notificacao_tocar), intencaoDoServico(2, ServicoAudio.ACAO_ALTERNAR))
    }

    private fun criarAcao(visual: Visual, intencao: PendingIntent): Notification.Action =
        Notification.Action.Builder(Icon.createWithResource(contexto, visual.icone), contexto.getString(visual.rotulo), intencao).build()

    /** O ícone e o rótulo (recursos) de um botão da notificação. */
    private class Visual(val icone: Int, val rotulo: Int)

    /** A segunda linha: com o metrônomo tocando, o andamento e o compasso que o JavaScript mandou; no resto, o texto do estado. */
    private fun textoDaLinha(): String {
        val metro = ServicoAudio.textoMetronomo
        val estado = estadoDoServico()
        return if (metro.isNotBlank() && !estado.gravando && !estado.tocando && !estado.hino && (estado.metronomo || estado.pausado)) metro else contexto.getString(texto())
    }

    private fun texto(): Int =
        when (situacaoDoServico(estadoDoServico())) {
            Situacao.GRAVANDO -> R.string.notificacao_gravando
            Situacao.METRONOMO -> R.string.notificacao_metronomo
            Situacao.PAUSADO -> R.string.notificacao_pausado
            Situacao.TOCANDO -> R.string.notificacao_tocando
        }

    private fun intencaoDeAbrir(): PendingIntent = PendingIntent.getActivity(
        contexto,
        0,
        Intent(contexto, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )

    private fun intencaoDoServico(codigo: Int, acao: String): PendingIntent = PendingIntent.getService(
        contexto,
        codigo,
        Intent(contexto, ServicoAudio::class.java).setAction(acao),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )
}
