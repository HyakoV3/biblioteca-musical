package app.bibliotecamusical

import android.content.pm.ServiceInfo

// Funções soltas do `ServicoAudio` (tipo em primeiro plano, zerar o estado e a recusa do `startForeground`), fora da classe para ela caber no limite.

/** O tipo do serviço em primeiro plano (Android 10 em diante): mídia, e microfone se há gravação. */
internal fun tipoDoServico(): Int {
    var tipo = if (MidiaDoServico.tocando || MidiaDoServico.metronomo || !MidiaDoServico.gravando) ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK else 0
    if (MidiaDoServico.gravando) tipo = tipo or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
    return tipo
}

/** Zera o que o serviço segurava: hino, gravação e metrônomo, tocando ou pausados. */
internal fun zerarEstadoDaMidia() {
    MidiaDoServico.tocando = false
    MidiaDoServico.gravando = false
    MidiaDoServico.metronomo = false
    MidiaDoServico.hinoPausado = false
    MidiaDoServico.metronomoPausado = false
    MidiaDoServico.temAnterior = false
    MidiaDoServico.temProximo = false
    MidiaDoServico.textoMetronomo = ""
}

/**
 * O Android recusou o `startForeground` (ForegroundServiceStartNotAllowedException no 12+, SecurityException sem a permissão do tipo de mídia,
 * restrição do fabricante): o hino segue tocando como antes, só sem a proteção, e o app não cai. Zera o estado e avisa o JavaScript do que era
 * gravação ou metrônomo. Quem chama encerra o serviço.
 */
internal fun registrarRecusaDoPrimeiroPlano(e: Exception) {
    android.util.Log.w("bm", "startForeground recusado; o hino segue sem o serviço", e)
    MidiaDoServico.aguardandoPrimeiroPlano = false
    MidiaDoServico.paradaPendente = false
    val eraGravacao = MidiaDoServico.gravando
    val eraMetronomo = MidiaDoServico.metronomo
    zerarEstadoDaMidia()
    if (eraGravacao) AvisosDoServico.aoFalhar?.invoke()
    if (eraMetronomo) AvisosDoServico.aoFalharMetronomo?.invoke()
}
