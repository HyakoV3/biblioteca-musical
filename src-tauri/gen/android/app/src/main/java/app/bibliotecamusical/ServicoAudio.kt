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
 * A notificação mostra o título do hino e o botão "Parar", que avisa o JavaScript (`AvisosDoServico.aoParar`).
 */
class ServicoAudio : Service() {
    companion object {
        const val CANAL = "reproducao"
        const val ID_NOTIFICACAO = 1
        const val ACAO_PARAR = "app.bibliotecamusical.PARAR"
        const val ACAO_ALTERNAR = "app.bibliotecamusical.ALTERNAR"
        const val ACAO_ANTERIOR = "app.bibliotecamusical.ANTERIOR"
        const val ACAO_PROXIMO = "app.bibliotecamusical.PROXIMO"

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

    private val trava by lazy { TravaDeCpu(this) }
    private val notificacao by lazy { NotificacaoServico(this) }
    // O play ou o pause do fone só vale se muda o estado (play com o som saindo, ou pause sem som, não faz nada).
    private val sessaoPreguicosa = lazy { SessaoDeMidia(this, { querTocar -> if (querTocar != somSaindo(tocando, metronomo)) alternarPelaNotificacao() }, this::pararPelaNotificacao, { ms -> AvisosDoServico.aoIrPara?.invoke(ms) }, { if (!gravando) AvisosDoServico.aoAnterior?.invoke() }, { if (!gravando) AvisosDoServico.aoProximo?.invoke() }) }
    private val sessao by sessaoPreguicosa

    override fun onCreate() {
        super.onCreate()
        // Só a sessão de mídia se atualiza com o progresso (a notificação em si não muda): barato, sem refazer a notificação a cada salto. Antes do `startForeground` a sessão nem existe.
        aoMudarProgresso = { if (sessaoPreguicosa.isInitialized()) sessao.atualizar(notificacao.titulo()) }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACAO_PARAR -> pararPelaNotificacao()
            ACAO_ALTERNAR -> alternarPelaNotificacao()
            ACAO_ANTERIOR -> if (!ativo) stopSelf() else if (!gravando) AvisosDoServico.aoAnterior?.invoke()
            ACAO_PROXIMO -> if (!ativo) stopSelf() else if (!gravando) AvisosDoServico.aoProximo?.invoke()
            else -> subirEmPrimeiroPlano()
        }
        // Se o sistema matar o processo, o hino já se perdeu: não faz sentido ressuscitar o serviço sem som.
        return START_NOT_STICKY
    }

    private fun subirEmPrimeiroPlano() {
        ativo = true
        if (!entrarEmPrimeiroPlano()) return
        aguardandoPrimeiroPlano = false
        if (paradaPendente) {
            // A pessoa já tinha pausado ou parado enquanto o serviço subia: agora que ele chamou `startForeground`, pode sair sem derrubar o app.
            paradaPendente = false
            encerrar()
            return
        }
        trava.segurar()
    }

    override fun onDestroy() {
        aoMudarProgresso = null
        esquecerProgresso()
        ativo = false
        zerarEstadoDaMidia()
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
        AvisosDoServico.aoParar?.invoke()
        AvisosDoServico.aoPararGravacao?.invoke()
        AvisosDoServico.aoPararMetronomo?.invoke()
        zerarEstadoDaMidia()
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
        val aviso = AvisosDoServico.aoAlternar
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
            registrarRecusaDoPrimeiroPlano(e)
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

/** Zera o que o serviço segurava: hino, gravação e metrônomo, tocando ou pausados. */
private fun zerarEstadoDaMidia() {
    ServicoAudio.tocando = false
    ServicoAudio.gravando = false
    ServicoAudio.metronomo = false
    ServicoAudio.hinoPausado = false
    ServicoAudio.metronomoPausado = false
    ServicoAudio.temAnterior = false
    ServicoAudio.temProximo = false
    ServicoAudio.textoMetronomo = ""
}

/**
 * O Android recusou o `startForeground` (ForegroundServiceStartNotAllowedException no 12+, SecurityException sem a permissão do tipo de mídia,
 * restrição do fabricante): o hino segue tocando como antes, só sem a proteção, e o app não cai. Zera o estado e avisa o JavaScript do que era
 * gravação ou metrônomo. Quem chama encerra o serviço.
 */
private fun registrarRecusaDoPrimeiroPlano(e: Exception) {
    android.util.Log.w("bm", "startForeground recusado; o hino segue sem o serviço", e)
    ServicoAudio.aguardandoPrimeiroPlano = false
    ServicoAudio.paradaPendente = false
    val eraGravacao = ServicoAudio.gravando
    val eraMetronomo = ServicoAudio.metronomo
    zerarEstadoDaMidia()
    if (eraGravacao) AvisosDoServico.aoFalhar?.invoke()
    if (eraMetronomo) AvisosDoServico.aoFalharMetronomo?.invoke()
}
