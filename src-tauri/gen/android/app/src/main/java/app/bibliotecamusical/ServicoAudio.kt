package app.bibliotecamusical

import android.app.Service
import android.content.Intent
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
    }

    private val trava by lazy { TravaDeCpu(this) }
    private val notificacao by lazy { NotificacaoServico(this) }
    private val botoes = BotoesDaNotificacao(this)
    // O play ou o pause do fone só vale se muda o estado (play com o som saindo, ou pause sem som, não faz nada).
    private val sessaoPreguicosa = lazy { SessaoDeMidia(this, { querTocar -> if (querTocar != somSaindo(MidiaDoServico.tocando, MidiaDoServico.metronomo)) botoes.alternar() }, botoes::parar, { ms -> AvisosDoServico.aoIrPara?.invoke(ms) }, { if (!MidiaDoServico.gravando) AvisosDoServico.aoAnterior?.invoke() }, { if (!MidiaDoServico.gravando) AvisosDoServico.aoProximo?.invoke() }) }
    private val sessao by sessaoPreguicosa

    override fun onCreate() {
        super.onCreate()
        // Só a sessão de mídia se atualiza com o progresso (a notificação em si não muda): barato, sem refazer a notificação a cada salto. Antes do `startForeground` a sessão nem existe.
        MidiaDoServico.aoMudarProgresso = { if (sessaoPreguicosa.isInitialized()) sessao.atualizar(notificacao.titulo()) }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    // tezcat:ignore Clean/Params assinatura imposta pela plataforma: `Service.onStartCommand` do Android tem de ter exatamente (Intent?, Int, Int)
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACAO_PARAR -> botoes.parar()
            ACAO_ALTERNAR -> botoes.alternar()
            ACAO_ANTERIOR -> botoes.navegar(AvisosDoServico.aoAnterior)
            ACAO_PROXIMO -> botoes.navegar(AvisosDoServico.aoProximo)
            else -> subirEmPrimeiroPlano()
        }
        // Se o sistema matar o processo, o hino já se perdeu: não faz sentido ressuscitar o serviço sem som.
        return START_NOT_STICKY
    }

    private fun subirEmPrimeiroPlano() {
        MidiaDoServico.ativo = true
        if (!entrarEmPrimeiroPlano()) return
        MidiaDoServico.aguardandoPrimeiroPlano = false
        if (MidiaDoServico.paradaPendente) {
            // A pessoa já tinha pausado ou parado enquanto o serviço subia: agora que ele chamou `startForeground`, pode sair sem derrubar o app.
            MidiaDoServico.paradaPendente = false
            encerrar()
            return
        }
        trava.segurar()
    }

    override fun onDestroy() {
        MidiaDoServico.aoMudarProgresso = null
        MidiaDoServico.esquecerProgresso()
        MidiaDoServico.ativo = false
        zerarEstadoDaMidia()
        Silencio.restaurar(this) // rede de segurança: o serviço morreu (botão Parar, recusa, sistema) sem o JavaScript avisar o fim da gravação
        if (sessaoPreguicosa.isInitialized()) sessao.liberar()
        trava.soltar()
        try {
            MidiaDoServico.aoOcioso?.invoke()
        } catch (e: Exception) {
            android.util.Log.w("bm", "não deu para pausar a WebView ao fim do serviço", e)
        }
        super.onDestroy()
    }

    /** Solta a trava de CPU, tira a notificação e para o serviço. */
    internal fun encerrar() {
        trava.soltar()
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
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
