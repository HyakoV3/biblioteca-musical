import java.io.File
import org.apache.tools.ant.taskdefs.condition.Os
import org.gradle.api.DefaultTask
import org.gradle.api.GradleException
import org.gradle.api.logging.LogLevel
import org.gradle.api.tasks.Input
import org.gradle.api.tasks.TaskAction
import javax.inject.Inject
import org.gradle.process.ExecOperations

abstract class BuildTask : DefaultTask() {
    @get:Inject
    abstract val execOperations: ExecOperations

    @Input
    var rootDirRel: String? = null
    @Input
    var projectDir: String? = null
    @Input
    var target: String? = null
    @Input
    var release: Boolean? = null

    @TaskAction
    fun assemble() {
        val executable = """npm"""
        val falha = tentar(executable) ?: return
        if (!Os.isFamily(Os.FAMILY_WINDOWS)) throw falha
        tentarComExtensoesDoWindows(executable, falha)
    }

    /** Roda o CLI do Tauri com `executable`; devolve a falha, ou `null` se deu certo. */
    private fun tentar(executable: String): Exception? =
        try {
            runTauriCli(executable)
            null
        } catch (e: Exception) {
            e
        }

    /** No Windows o `npm` pode ser `npm.exe`, `npm.cmd` ou `npm.bat`: tenta cada um e, se nenhum serve, lança a última falha. */
    private fun tentarComExtensoesDoWindows(executable: String, primeiraFalha: Exception) {
        var ultimaFalha = primeiraFalha
        for (extensao in listOf(".exe", ".cmd", ".bat")) {
            ultimaFalha = tentar(executable + extensao) ?: return
        }
        throw ultimaFalha
    }

    fun runTauriCli(executable: String) {
        val rootDirRel = rootDirRel ?: throw GradleException("rootDirRel cannot be null")
        val target = target ?: throw GradleException("target cannot be null")
        val release = release ?: throw GradleException("release cannot be null")
        val args = argumentos(release, target)

        execOperations.exec {
            workingDir(File(projectDir, rootDirRel))
            executable(executable)
            args(args)
        }.assertNormalExitValue()
    }

    /** Os argumentos do `npm run -- tauri android android-studio-script`, com a verbosidade do Gradle e o modo de build. */
    private fun argumentos(release: Boolean, target: String): List<String> {
        val verbosidade = when {
            logger.isEnabled(LogLevel.DEBUG) -> listOf("-vv")
            logger.isEnabled(LogLevel.INFO) -> listOf("-v")
            else -> emptyList()
        }
        val modo = if (release) listOf("--release") else emptyList()
        return listOf("run", "--", "tauri", "android", "android-studio-script") + verbosidade + modo + listOf("--target", target)
    }
}
