package app.bibliotecamusical

/** O que os botões da notificação e do fone fazem no `ServicoAudio` (parar, tocar ou pausar, anterior e próximo), separado dele para a classe caber no limite. */
internal class BotoesDaNotificacao(private val servico: ServicoAudio) {
    /** O toque em "Parar" na notificação: avisa o JavaScript, zera o que o serviço segurava e se encerra. */
    fun parar() {
        AvisosDoServico.aoParar?.invoke()
        AvisosDoServico.aoPararGravacao?.invoke()
        AvisosDoServico.aoPararMetronomo?.invoke()
        zerarEstadoDaMidia()
        MidiaDoServico.tituloAtual = ""
        servico.encerrar()
    }

    /** O toque em "Tocar ou Pausar" na notificação: o JavaScript decide o que fazer (hino ou metrônomo) e devolve o novo estado. Na gravação não alterna nada. */
    fun alternar() {
        if (!MidiaDoServico.ativo) {
            servico.stopSelf()
            return
        }
        if (MidiaDoServico.gravando) return
        val aviso = AvisosDoServico.aoAlternar
        if (aviso == null) {
            // A ponte foi solta (Activity destruída): ninguém responderia ao botão. Derruba a notificação em vez de deixar um "Tocar" morto.
            android.util.Log.w("bm", "Tocar ou Pausar sem a ponte do JavaScript; encerrando o serviço")
            MidiaDoServico.hinoPausado = false
            MidiaDoServico.metronomoPausado = false
            MidiaDoServico.tituloAtual = ""
            servico.encerrar()
            return
        }
        aviso.invoke()
    }

    /** Anterior ou próximo pela notificação: sem nada ativo o serviço se encerra; durante a gravação nada acontece; senão avisa o JavaScript. */
    fun navegar(aviso: (() -> Unit)?) {
        if (!MidiaDoServico.ativo) servico.stopSelf() else if (!MidiaDoServico.gravando) aviso?.invoke()
    }
}
