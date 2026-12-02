package app.bibliotecamusical

import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder

/**
 * Serviço em primeiro plano (tipo mídia) que mantém o app vivo enquanto um hino toca, para o som não parar com a tela bloqueada ou o app em
 * segundo plano (I-22). Quem o liga e desliga é o JavaScript, pela ponte `BmServico` (ver `PonteServico.kt`): liga ao começar a tocar
 * (o toque em "tocar" deixa o app visível, que é o que o Android 12 em diante exige para iniciar um serviço em primeiro plano) e desliga ao
 * pausar, parar ou terminar. O som em si continua sendo gerado na WebView; o serviço só segura o processo e a CPU (WAKE_LOCK parcial).
 * A notificação mostra o título do hino e o botão "Parar", que avisa o JavaScript (`aoParar`).
 */
class ServicoAudio : Service() {
    companion object {
        const val CANAL = "reproducao"
        const val ID_NOTIFICACAO = 1
        const val ACAO_PARAR = "app.bibliotecamusical.PARAR"
        const val ACAO_ALTERNAR = "app.bibliotecamusical.ALTERNAR"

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

        /** O Android pediu para ir a um ponto do hino (arrastar a barra da notificação): avisa o JavaScript, que salta (`reproducao.irPara`). Em milissegundos. */
        @Volatile
        var aoIrPara: ((Long) -> Unit)? = null

        /** A ponte avisa que o progresso mudou: o serviço vivo atualiza só a sessão de mídia, sem refazer a notificação. */
        @Volatile
        var aoMudarProgresso: (() -> Unit)? = null

        /** Esquece o progresso (parou, acabou ou é outro som): a barra volta a ficar escondida. */
        fun esquecerProgresso() {
            posicaoMs = -1
            duracaoMs = 0
        }

        /** Avisa o JavaScript que a pessoa tocou em "Parar" na notificação (definido pela ponte; nulo com o app fechado). */
        @Volatile
        var aoParar: (() -> Unit)? = null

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

        /** Avisa o JavaScript que a pessoa tocou em "Tocar ou Pausar" na notificação ou no fone (definido pela ponte; o JavaScript decide e devolve o estado). */
        @Volatile
        var aoAlternar: (() -> Unit)? = null

        /** Título do hino que toca (a notificação o mostra enquanto `tocando`); o da gravação é o nome do app. */
        var tituloAtual = ""

        /** O serviço existe (criado e ainda não destruído): aí um pedido de atualização usa `startService`, que também vale com o app em segundo plano. */
        var ativo = false

        /** O Android recusou subir o serviço de gravação: avisa o JavaScript, que deixa de contar com a proteção (definido pela ponte). */
        @Volatile
        var aoFalhar: (() -> Unit)? = null

        /** Avisa o JavaScript que a pessoa tocou em "Parar" na notificação com o metrônomo ligado (definido pela ponte; nulo com o app fechado). */
        @Volatile
        var aoPararMetronomo: (() -> Unit)? = null

        /** O Android recusou subir o serviço do metrônomo: avisa o JavaScript, que para e mostra o aviso. */
        @Volatile
        var aoFalharMetronomo: (() -> Unit)? = null

        /** Avisa o JavaScript que a pessoa tocou em "Parar" na notificação durante uma gravação (definido pela ponte; nulo com o app fechado). */
        @Volatile
        var aoPararGravacao: (() -> Unit)? = null
    }

    private val trava by lazy { TravaDeCpu(this) }
    private val notificacao by lazy { NotificacaoServico(this) }
    private val sessaoPreguicosa = lazy { SessaoDeMidia(this, this::alternarPeloFone, this::pararPelaNotificacao, { ms -> aoIrPara?.invoke(ms) }) }
    private val sessao by sessaoPreguicosa

    override fun onCreate() {
        super.onCreate()
        // Só a sessão de mídia se atualiza com o progresso (a notificação em si não muda): barato, sem refazer a notificação a cada salto. Antes do `startForeground` a sessão nem existe.
        aoMudarProgresso = { if (sessaoPreguicosa.isInitialized()) sessao.atualizar(notificacao.titulo()) }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACAO_PARAR) {
            pararPelaNotificacao()
            return START_NOT_STICKY
        }
        if (intent?.action == ACAO_ALTERNAR) {
            alternarPelaNotificacao()
            return START_NOT_STICKY
        }
        ativo = true
        if (!entrarEmPrimeiroPlano()) return START_NOT_STICKY
        aguardandoPrimeiroPlano = false
        if (paradaPendente) {
            // A pessoa já tinha pausado ou parado enquanto o serviço subia: agora que ele chamou `startForeground`, pode sair sem derrubar o app.
            paradaPendente = false
            encerrar()
            return START_NOT_STICKY
        }
        trava.segurar()
        // Se o sistema matar o processo, o hino já se perdeu: não faz sentido ressuscitar o serviço sem som.
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        aoMudarProgresso = null
        esquecerProgresso()
        ativo = false
        tocando = false
        gravando = false
        metronomo = false
        hinoPausado = false
        metronomoPausado = false
        if (sessaoPreguicosa.isInitialized()) sessao.liberar()
        trava.soltar()
        try {
            aoOcioso?.invoke()
        } catch (e: Exception) {
            android.util.Log.w("bm", "não deu para pausar a WebView ao fim do serviço", e)
        }
        super.onDestroy()
    }

    private fun encerrar() {
        trava.soltar()
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    /** O toque em "Parar" na notificação: avisa o JavaScript, zera o que o serviço segurava e se encerra. */
    private fun pararPelaNotificacao() {
        aoParar?.invoke()
        aoPararGravacao?.invoke()
        aoPararMetronomo?.invoke()
        tocando = false
        gravando = false
        metronomo = false
        hinoPausado = false
        metronomoPausado = false
        tituloAtual = ""
        encerrar()
    }

    /** O toque em "Tocar ou Pausar" na notificação: o JavaScript decide o que fazer (hino ou metrônomo) e devolve o novo estado. Na gravação não alterna nada. */
    private fun alternarPelaNotificacao() {
        if (!ativo) {
            stopSelf()
            return
        }
        if (gravando) return
        val aviso = aoAlternar
        if (aviso == null) {
            // A ponte foi solta (Activity destruída): ninguém responderia ao botão. Derruba a notificação em vez de deixar um "Tocar" morto.
            android.util.Log.w("bm", "Tocar ou Pausar sem a ponte do JavaScript; encerrando o serviço")
            hinoPausado = false
            metronomoPausado = false
            tituloAtual = ""
            encerrar()
            return
        }
        aviso.invoke()
    }

    /** O play ou o pause do fone: só vale se muda o estado (play com o som saindo, ou pause sem som, não faz nada). */
    private fun alternarPeloFone(querTocar: Boolean) {
        if (querTocar != somSaindo(tocando, metronomo)) alternarPelaNotificacao()
    }

    /** Chama `startForeground` com a notificação do estado atual. Devolve false se o Android recusou (o serviço já se encerrou). */
    private fun entrarEmPrimeiroPlano(): Boolean {
        val titulo = notificacao.titulo()
        try {
            notificacao.criarCanal()
            sessao.atualizar(titulo)
            val pronta = notificacao.montar(titulo, sessao.token)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) startForeground(ID_NOTIFICACAO, pronta, tipoDoServico()) else startForeground(ID_NOTIFICACAO, pronta)
            return true
        } catch (e: Exception) {
            // O Android recusou (ForegroundServiceStartNotAllowedException no 12+, SecurityException sem a permissão do tipo de mídia, restrição
            // do fabricante): o hino segue tocando como antes, só sem a proteção, e o app não cai.
            android.util.Log.w("bm", "startForeground recusado; o hino segue sem o serviço", e)
            aguardandoPrimeiroPlano = false
            paradaPendente = false
            val eraGravacao = gravando
            val eraMetronomo = metronomo
            hinoPausado = false
            metronomoPausado = false
            tocando = false
            gravando = false
            metronomo = false
            if (eraGravacao) aoFalhar?.invoke()
            if (eraMetronomo) aoFalharMetronomo?.invoke()
            stopSelf()
            return false
        }
    }
}

/** O tipo do serviço em primeiro plano (Android 10 em diante): mídia, e microfone se há gravação. */
private fun tipoDoServico(): Int {
    var tipo = if (ServicoAudio.tocando || ServicoAudio.metronomo || !ServicoAudio.gravando) ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK else 0
    if (ServicoAudio.gravando) tipo = tipo or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
    return tipo
}
