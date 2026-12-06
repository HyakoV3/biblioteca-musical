package app.bibliotecamusical

/**
 * Os avisos do serviço ao JavaScript (I-22, I-47): cada campo é um gancho que a `PonteServico` define ao ser criada e solta na `onDestroy` da Activity
 * (`soltar`); nulo com o app fechado. Os campos são estáticos e sobrevivem à Activity, então quem os preenche guarda só referências fracas.
 */
internal object AvisosDoServico {
    /** O Android pediu para ir a um ponto do hino (arrastar a barra da notificação): avisa o JavaScript, que salta (`reproducao.irPara`). Em milissegundos. */
    @Volatile
    var aoIrPara: ((Long) -> Unit)? = null

    /** Avisa o JavaScript que a pessoa tocou em "Parar" na notificação (definido pela ponte; nulo com o app fechado). */
    @Volatile
    var aoParar: (() -> Unit)? = null

    /** Avisa o JavaScript que a pessoa tocou em "Parar" na notificação durante uma gravação (definido pela ponte; nulo com o app fechado). */
    @Volatile
    var aoPararGravacao: (() -> Unit)? = null

    /** Avisa o JavaScript que a pessoa tocou em "Parar" na notificação com o metrônomo ligado (definido pela ponte; nulo com o app fechado). */
    @Volatile
    var aoPararMetronomo: (() -> Unit)? = null

    /** O Android recusou subir o serviço de gravação: avisa o JavaScript, que deixa de contar com a proteção (definido pela ponte). */
    @Volatile
    var aoFalhar: (() -> Unit)? = null

    /** O Android recusou subir o serviço do metrônomo: avisa o JavaScript, que para e mostra o aviso. */
    @Volatile
    var aoFalharMetronomo: (() -> Unit)? = null

    /** Avisa o JavaScript que a pessoa tocou em "Tocar ou Pausar" na notificação ou no fone (definido pela ponte; o JavaScript decide e devolve o estado). */
    @Volatile
    var aoAlternar: (() -> Unit)? = null

    /** O hino anterior ou o seguinte da lista foi pedido na notificação ou no fone (I-47): o JavaScript toca o vizinho. */
    @Volatile
    var aoAnterior: (() -> Unit)? = null

    @Volatile
    var aoProximo: (() -> Unit)? = null

    /** Solta todos os avisos quando a Activity é destruída (ela e a WebView não podem ficar presas a um campo estático). */
    fun soltar() {
        aoIrPara = null
        aoParar = null
        aoPararGravacao = null
        aoPararMetronomo = null
        aoFalhar = null
        aoFalharMetronomo = null
        aoAlternar = null
        aoAnterior = null
        aoProximo = null
    }
}
