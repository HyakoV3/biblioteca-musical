package app.bibliotecamusical

import android.app.NotificationManager
import android.content.Context
import android.os.Build
import android.util.Log

/**
 * Silêncio enquanto o Gravador grava: liga o Não Perturbe em "somente alarmes", que cala ligações e notificações e deixa a mídia
 * (o hino e o metrônomo) tocar, e devolve o aparelho como estava quando a gravação para. Só age se a pessoa ligou a opção e concedeu o acesso.
 * O que foi mudado fica marcado em disco até ser desfeito: se o processo morrer gravando, a abertura seguinte do app desfaz.
 *
 * Android 15 em diante (targetSdk 35+): o app não mexe mais no Não Perturbe global; `setInterruptionFilter` liga e desliga uma regra própria, e
 * pedir `ALL` só desliga essa regra. Antes disso o filtro é global, então só é mudado se estava em `ALL` e só é devolvido se continua como foi
 * deixado. Lá, um "somente alarmes" que a pessoa ligue depois de o app morrer gravando também é desfeito na abertura seguinte: preferimos isso a
 * arriscar deixar o celular mudo.
 */
object Silencio {
    private const val ARQUIVO = "silencio"
    private const val LIGADO = "ligado"
    private const val APLICADO = "aplicado"
    private const val PERGUNTADO = "perguntado"

    private fun guardado(contexto: Context) = contexto.getSharedPreferences(ARQUIVO, Context.MODE_PRIVATE)

    fun ligado(contexto: Context): Boolean = guardado(contexto).getBoolean(LIGADO, false)

    /** Qualquer escolha explícita (ligar ou desligar) vale como resposta: o app não pergunta de novo. */
    fun definir(contexto: Context, ligar: Boolean) = guardado(contexto).edit().putBoolean(LIGADO, ligar).putBoolean(PERGUNTADO, true).apply()

    /** A pessoa já respondeu à pergunta da primeira gravação (ou já tinha mexido na opção antes de a pergunta existir). */
    fun perguntado(contexto: Context): Boolean = guardado(contexto).let { it.getBoolean(PERGUNTADO, false) || it.contains(LIGADO) }

    fun permitido(contexto: Context): Boolean = avisos(contexto).isNotificationPolicyAccessGranted

    /** A gravação começou: silencia, se a opção está ligada, há acesso e o aparelho não estava já em Não Perturbe. */
    fun aplicar(contexto: Context) {
        restaurar(contexto) // uma sobra de antes é desfeita primeiro, para não ser confundida com a escolha da pessoa
        val avisos = avisos(contexto)
        if (!ligado(contexto) || !permitido(contexto) || avisos.currentInterruptionFilter != NotificationManager.INTERRUPTION_FILTER_ALL) return
        // A marca vem antes da chamada (se o processo morrer logo depois, a abertura seguinte desfaz) e sai se o Android recusar.
        if (marcar(contexto, true) && !filtrar(avisos, NotificationManager.INTERRUPTION_FILTER_ALARMS)) marcar(contexto, false)
    }

    /** `commit`, não `apply`: a marca tem de estar em disco antes de o filtro mudar, ou um processo morto no meio a perde. */
    private fun marcar(contexto: Context, aplicado: Boolean): Boolean {
        val gravou = guardado(contexto).edit().putBoolean(APLICADO, aplicado).commit()
        if (!gravou) Log.w("bm", "não deu para gravar a marca do silêncio ($aplicado)")
        return gravou
    }

    /** A gravação parou (ou o app voltou depois de morrer gravando): desfaz só o que este app fez. Sem o acesso, a marca fica para tentar depois. */
    fun restaurar(contexto: Context) {
        if (!guardado(contexto).getBoolean(APLICADO, false)) return
        if (!permitido(contexto)) {
            Log.w("bm", "sem acesso ao Não Perturbe: o silêncio será desfeito quando o acesso voltar")
            return
        }
        val avisos = avisos(contexto)
        val proprio = Build.VERSION.SDK_INT >= Build.VERSION_CODES.VANILLA_ICE_CREAM
        val desfazer = proprio || avisos.currentInterruptionFilter == NotificationManager.INTERRUPTION_FILTER_ALARMS
        if (!desfazer || filtrar(avisos, NotificationManager.INTERRUPTION_FILTER_ALL)) marcar(contexto, false)
    }
}

private fun avisos(contexto: Context) = contexto.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

/** O acesso pode ser revogado entre a conferência e a chamada: a opção acessória nunca pode derrubar o serviço da escuta. */
private fun filtrar(avisos: NotificationManager, filtro: Int): Boolean = try {
    avisos.setInterruptionFilter(filtro)
    true
} catch (e: SecurityException) {
    Log.w("bm", "o Android recusou mudar o Não Perturbe", e)
    false
}
