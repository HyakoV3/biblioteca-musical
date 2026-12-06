[Português](android.md) · [English](android.en.md) · **Español**

# Descargar e instalar en Android

La app es **independiente y no oficial** y está en **prueba cerrada**. Android es el objetivo principal del proyecto.

## Con un programa (tienda)

**Google Play.** La app está en prueba cerrada en la Play Console, abierta solo a testers invitados; todavía no hay página pública en la tienda.

Enlace de la tienda: se añadirá en cuanto se lance la app.

## Sin programa (directo desde GitHub)

1. Abra la página de [Releases](https://github.com/HyakoV3/biblioteca-musical/releases) y elija la versión más nueva (la de arriba).
2. Descargue el archivo `bibliotecamusical-<versión>.apk` (el que termina en `.apk`).
3. En el dispositivo, permita **instalar apps desconocidas** para el navegador o el gestor de archivos y toque el `.apk`. Play Protect puede avisar que la app no es conocida (esperado en un APK de prueba).
4. Al actualizar, instale encima. **No desinstale**: desinstalar borra las grabaciones y los paquetes descargados.

Con un computador y `adb` (depuración USB activada): `adb install -r bibliotecamusical-<versión>.apk`.

El `.aab` del mismo release **no es para instalar**: es el formato que solo usa la tienda; el `SHA256SUMS` solo sirve para verificar el archivo (véase abajo). Cómo se genera y firma el release está en el [`release-e-apk-no-github.md`](release-e-apk-no-github.md) en portugués; la tabla de versiones, tamaños y sumas, en el [`apk-de-teste.md`](apk-de-teste.md) en portugués.

### Verificar el archivo descargado (SHA-256)

Descargue también el `SHA256SUMS` del mismo release, en la misma carpeta del `.apk`:

```sh
sha256sum -c --ignore-missing SHA256SUMS      # Linux
grep "\.apk" SHA256SUMS | shasum -a 256 -c            # macOS
```

En Windows (PowerShell): `Get-FileHash .\bibliotecamusical-<versión>.apk -Algorithm SHA256` y compare el valor con la línea del archivo en `SHA256SUMS`. Una línea `OK` (o un valor igual) indica que el archivo no fue alterado.

## En computador u otros sistemas

El proyecto **no publica** instalador para computador. El `src-tauri/tauri.conf.json` no restringe los destinos, así que la versión de escritorio funciona para **desarrollar** (`npm run tauri dev`, vea el [README](../README.es.md)), pero ningún flujo de `.github/workflows/` genera ni publica una app para Windows, macOS o Linux. Tampoco hay una forma probada de ejecutar la app de Android en un computador. Todavía no hay.

Para el iPhone, vea [`ios.es.md`](ios.es.md).
