package app.bibliotecamusical

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build

/**
 * Liga, atualiza e desliga o `ServicoAudio` a partir da `PonteServico`. Tudo aqui roda na thread principal (a ponte passa para ela antes de chamar).
 */
class ControleDoServico(private val atividade: MainActivity) {
    private var pediuNotificacao = false

    fun ligar(titulo: String) {
        if (titulo.isNotBlank()) MidiaDoServico.tituloAtual = titulo.take(120)
        val intent = Intent(atividade, ServicoAudio::class.java)
        if (MidiaDoServico.ativo) {
            atualizar(intent)
            return
        }
        pedirPermissaoDeNotificacao()
        MidiaDoServico.paradaPendente = false
        MidiaDoServico.aguardandoPrimeiroPlano = true
        try {
            atividade.startForegroundService(intent)
        } catch (e: Exception) {
            MidiaDoServico.aguardandoPrimeiroPlano = false
            // O Android pode recusar (app fora da tela, restrição do fabricante): o hino segue tocando como antes, só sem a proteção.
            android.util.Log.w("bm", "serviço de reprodução não iniciou", e)
            avisarRecusa()
        }
    }

    fun desligarSeOcioso() {
        if (MidiaDoServico.tocando || MidiaDoServico.gravando || MidiaDoServico.metronomo || MidiaDoServico.pausadoAlgum()) {
            // Só uma das atividades terminou (ou há mídia pausada, que mantém a notificação): o serviço fica, com o tipo, o título e o texto do que sobrou.
            if (MidiaDoServico.ativo) ligar("")
            return
        }
        MidiaDoServico.tituloAtual = ""
        if (MidiaDoServico.aguardandoPrimeiroPlano) {
            // O serviço ainda está subindo: parar agora o destruiria sem ele ter chamado `startForeground` (o Android derrubaria o app).
            // Ele se encerra sozinho assim que chamar.
            MidiaDoServico.paradaPendente = true
        } else {
            atividade.stopService(Intent(atividade, ServicoAudio::class.java))
        }
    }

    /** Já está no ar: só refaz o tipo, o título e o texto da notificação (`startService` vale também com o app em segundo plano). */
    private fun atualizar(intent: Intent) {
        MidiaDoServico.paradaPendente = false
        try {
            atividade.startService(intent)
        } catch (e: Exception) {
            android.util.Log.w("bm", "não deu para atualizar o serviço", e)
        }
    }

    /** O serviço não subiu: zera o que ele deveria segurar e avisa o JavaScript do que era gravação ou metrônomo. */
    private fun avisarRecusa() {
        val eraGravacao = MidiaDoServico.gravando
        val eraMetronomo = MidiaDoServico.metronomo
        MidiaDoServico.tocando = false
        MidiaDoServico.gravando = false
        MidiaDoServico.metronomo = false
        if (eraGravacao) AvisosDoServico.aoFalhar?.invoke()
        if (eraMetronomo) AvisosDoServico.aoFalharMetronomo?.invoke()
    }

    /** Android 13 em diante: sem a permissão o serviço roda, mas a notificação (e o botão "Parar") não aparece. Pede uma vez por abertura do app. */
    private fun pedirPermissaoDeNotificacao() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || pediuNotificacao) return
        if (atividade.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return
        pediuNotificacao = true
        atividade.requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS)) { }
    }
}
