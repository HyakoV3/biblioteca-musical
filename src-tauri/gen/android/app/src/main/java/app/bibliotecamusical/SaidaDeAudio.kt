package app.bibliotecamusical

import android.content.Context
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject

/** Consulta ao Android de onde o som sai agora (fone ou alto-falante). Só lê as saídas de áudio; qualquer falha vale como "sem fone" e "alto-falante". */
internal object SaidaDeAudio {
    /** Há fone ligado (com fio, USB ou Bluetooth)? */
    fun temFone(contexto: Context): Boolean {
        return try {
            tipos(contexto).any { ehFone(it) }
        } catch (e: Exception) {
            android.util.Log.w("bm", "não deu para saber se há fone", e)
            false
        }
    }

    /** "usb", "fio", "bluetooth" ou "alto-falante"; com várias saídas ligadas vale a ordem do Android (USB, depois fio, depois Bluetooth). */
    fun rota(contexto: Context): String {
        return try {
            rotaDosTipos(tipos(contexto))
        } catch (e: Exception) {
            android.util.Log.w("bm", "não deu para saber a rota de saída", e)
            "alto-falante"
        }
    }

    /**
     * O estado do áudio do aparelho, em JSON, para o diagnóstico de som: volume de mídia e o máximo, mudo, modo do áudio (0 normal, 3 em comunicação), se há mídia tocando e os TIPOS das saídas
     * conectadas. Nunca os nomes dos aparelhos (um fone Bluetooth pode ter o nome da pessoa). Cada campo falha sozinho: o que não deu para ler fica de fora, sem derrubar o resto.
     */
    fun estado(contexto: Context): String {
        val json = JSONObject()
        val audio = try {
            contexto.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        } catch (e: Exception) {
            android.util.Log.w("bm", "não deu para abrir o AudioManager", e)
            return json.toString()
        }
        preencherEstado(json, audio)
        return json.toString()
    }

    private fun preencherEstado(json: JSONObject, audio: AudioManager) {
        lerCampo("volume") {
            json.put("volumeMidia", audio.getStreamVolume(AudioManager.STREAM_MUSIC))
            json.put("volumeMaximo", audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC))
        }
        lerCampo("mudo") { json.put("mudo", audio.isStreamMute(AudioManager.STREAM_MUSIC)) }
        lerCampo("modo") { json.put("modo", audio.mode) }
        lerCampo("tocando") { json.put("tocandoMidia", audio.isMusicActive) }
        lerCampo("saidas") {
            val nomes = audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS).mapNotNull { nomeDoTipo(it.type) }.distinct()
            json.put("saidas", JSONArray(nomes))
        }
    }

    private inline fun lerCampo(nome: String, bloco: () -> Unit) {
        try {
            bloco()
        } catch (e: Exception) {
            android.util.Log.w("bm", "não deu para ler $nome do áudio", e)
        }
    }

    private fun tipos(contexto: Context): List<Int> {
        val audio = contexto.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        return audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS).map { it.type }
    }
}

private fun rotaDosTipos(tipos: List<Int>): String = when {
    tipos.any { ehUsb(it) } -> "usb"
    tipos.any { ehFio(it) } -> "fio"
    tipos.any { ehBluetooth(it) } -> "bluetooth"
    else -> "alto-falante"
}

/** O tipo da saída em palavras do app, ou nulo se não importa (ex.: o auricular de chamada ou o dispositivo de teste). */
private fun nomeDoTipo(tipo: Int): String? = when {
    ehUsb(tipo) -> "usb"
    ehFio(tipo) -> "fio"
    ehBluetooth(tipo) -> "bluetooth"
    tipo == AudioDeviceInfo.TYPE_BUILTIN_SPEAKER -> "alto-falante"
    else -> null
}

private fun ehFone(tipo: Int): Boolean = when (tipo) {
    AudioDeviceInfo.TYPE_WIRED_HEADPHONES, AudioDeviceInfo.TYPE_WIRED_HEADSET, AudioDeviceInfo.TYPE_USB_HEADSET,
    AudioDeviceInfo.TYPE_BLUETOOTH_A2DP, AudioDeviceInfo.TYPE_BLUETOOTH_SCO -> true
    else -> ehBle(tipo)
}

private fun ehBle(tipo: Int): Boolean = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && tipo == AudioDeviceInfo.TYPE_BLE_HEADSET

private fun ehUsb(tipo: Int): Boolean = tipo == AudioDeviceInfo.TYPE_USB_HEADSET || tipo == AudioDeviceInfo.TYPE_USB_DEVICE

private fun ehFio(tipo: Int): Boolean = tipo == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || tipo == AudioDeviceInfo.TYPE_WIRED_HEADSET

private fun ehBluetooth(tipo: Int): Boolean =
    tipo == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || tipo == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || ehBle(tipo)
