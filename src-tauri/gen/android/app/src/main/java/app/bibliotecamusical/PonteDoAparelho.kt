package app.bibliotecamusical

import android.view.WindowManager
import android.webkit.JavascriptInterface

/**
 * A parte da ponte `window.BmServico` que consulta ou ajusta o aparelho (fone, tela acesa, estado e rota do áudio), separada do controle do serviço
 * em `PonteServico`, que a herda: o JavaScript chama tudo no mesmo objeto `BmServico`. Os métodos chegam em uma thread da WebView.
 */
open class PonteDoAparelho(protected val atividade: MainActivity) {
    /** Há fone ligado (com fio, USB ou Bluetooth)? Com ele o hino pode tocar durante a gravação sem entrar no microfone. */
    @JavascriptInterface
    fun temFone(): Boolean {
        return SaidaDeAudio.temFone(atividade)
    }

    /**
     * Mantém a tela acesa (`FLAG_KEEP_SCREEN_ON` da janela) enquanto `ligar` for verdadeiro; falso devolve a tela ao tempo do sistema.
     * A janela só aceita a mudança na thread principal.
     */
    @JavascriptInterface
    fun manterTela(ligar: Boolean) {
        atividade.runOnUiThread {
            try {
                if (ligar) atividade.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                else atividade.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            } catch (e: Exception) {
                android.util.Log.w("bm", "não deu para mexer na tela ligada", e)
            }
        }
    }

    /**
     * O estado do áudio do aparelho em JSON (volume de mídia e o máximo, mudo, modo, mídia tocando, tipos das saídas), para o diagnóstico de som. Sem nomes de aparelhos.
     */
    @JavascriptInterface
    fun estadoDoAudio(): String {
        return SaidaDeAudio.estado(atividade)
    }

    /**
     * De onde o som sai agora: "usb" (fone ou cabo com conversor na USB-C), "fio" (3,5 mm), "bluetooth" ou "alto-falante". Com várias saídas
     * ligadas vale a ordem do Android (USB, depois fio, depois Bluetooth). O app escolhe o modo de áudio POR rota (as rotas estalam diferente).
     */
    @JavascriptInterface
    fun rotaDeSaida(): String {
        return SaidaDeAudio.rota(atividade)
    }
}
