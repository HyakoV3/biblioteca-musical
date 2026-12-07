package app.bibliotecamusical

import android.app.ActivityManager
import android.content.Context
import android.os.Debug
import org.json.JSONObject

/**
 * A leitura da memória do aparelho para o diagnóstico de som (LEVE-13): `ActivityManager.MemoryInfo` (`totalMem`, `availMem`, `threshold`, `lowMemory`), `isLowRamDevice()` e o PSS do app
 * (`Debug.getMemoryInfo`). O PSS é só do processo do app: a WebView roda em OUTRO processo, então ele SUBCONTA o que o app usa de verdade (é estimativa). Cada campo falha sozinho: o que não deu
 * para ler fica de fora do JSON.
 */
internal object MemoriaDoAparelho {
    fun leitura(contexto: Context): String {
        val json = JSONObject()
        val gerente = try {
            contexto.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        } catch (e: Exception) {
            android.util.Log.w("bm", "não deu para abrir o ActivityManager", e)
            return json.toString()
        }
        ler("memória do sistema") { preencherSistema(json, gerente) }
        ler("RAM baixa") { json.put("baixaRam", gerente.isLowRamDevice) }
        ler("PSS do app") { json.put("appKb", pssDoApp()) }
        return json.toString()
    }

    private fun pssDoApp(): Int {
        val info = Debug.MemoryInfo()
        Debug.getMemoryInfo(info)
        return info.totalPss
    }

    private fun preencherSistema(json: JSONObject, gerente: ActivityManager) {
        val info = ActivityManager.MemoryInfo()
        gerente.getMemoryInfo(info)
        json.put("totalBytes", info.totalMem)
        json.put("livreBytes", info.availMem)
        json.put("limiarBytes", info.threshold)
        json.put("pouca", info.lowMemory)
    }

    private fun ler(nome: String, bloco: () -> Unit) {
        runCatching(bloco).onFailure { android.util.Log.w("bm", "não deu para ler $nome", it) }
    }
}
