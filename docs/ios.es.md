[Português](ios.md) · [English](ios.en.md) · **Español**

# Descargar e instalar en iPhone

La app es **independiente y no oficial**. Hoy **no hay app en la App Store ni en TestFlight**: ambas exigen la cuenta de pago de Apple Developer, que el proyecto todavía no tiene (vea la sección de iOS de [`roadmap-pendencias.md`](roadmap-pendencias.md), en portugués).

## Con un programa (tienda)

**App Store y TestFlight:** todavía no existen.

Enlace de la tienda: se añadirá en cuanto se lance la app.

## Sin programa (lo que existe hoy)

- **`.ipa` sin firma.** Cada release de GitHub trae `bibliotecamusical-<versión>-sem-assinatura.ipa` (si el job de iOS falla en una etiqueta, el release sale sin él). **No se instala solo**: hay que firmarlo con su propio Apple ID, en un Mac, con Sideloadly, AltStore o Xcode. El perfil gratuito dura 7 días. Los pasos y límites están en [`ios-instalar-no-iphone.md`](ios-instalar-no-iphone.md) (en portugués). Que **se instala, abre y suena en el dispositivo** todavía no está confirmado en un iPhone.
- **Simulador.** `.github/workflows/ios-pr.yml` compila la app para el simulador del iPhone, sin firma, en las PR que tocan la app. Solo comprueba que compila; no es una forma de distribuir.

Cómo se genera el release: [`release-e-apk-no-github.md`](release-e-apk-no-github.md) (en portugués).

### Verificar el archivo descargado (SHA-256)

Descargue el `SHA256SUMS` del mismo release, en la misma carpeta del `.ipa`:

```sh
grep "\.ipa" SHA256SUMS | shasum -a 256 -c            # macOS
sha256sum -c --ignore-missing SHA256SUMS       # Linux
```

`OK` indica que el archivo no fue alterado.

## En computador u otros sistemas

El proyecto **no publica** instalador para computador (la versión de escritorio funciona solo para desarrollar, `npm run tauri dev`). Un Mac solo interviene como la máquina que firma e instala el `.ipa` en el iPhone. Para Android, vea [`android.es.md`](android.es.md).
