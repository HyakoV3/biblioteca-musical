[Português](ios.md) · **English** · [Español](ios.es.md)

# Download and install on iPhone

The app is **independent and unofficial**. Today there is **no app on the App Store or TestFlight**: both require the paid Apple Developer account, which the project does not have yet (see the iOS section of [`roadmap-pendencias.md`](roadmap-pendencias.md), in Portuguese).

## With a program (store)

**App Store and TestFlight:** do not exist yet.

Store link: will be added as soon as the app is released.

## Without a program (what exists today)

- **Unsigned `.ipa`.** Each GitHub release carries `bibliotecamusical-<version>-sem-assinatura.ipa` (if the iOS job fails on a tag, the release comes out without it). It **does not install by itself**: you must sign it with your own Apple ID, on a Mac, using Sideloadly, AltStore or Xcode. The free profile lasts 7 days. The steps and limits are in [`ios-instalar-no-iphone.md`](ios-instalar-no-iphone.md) (Portuguese). That it **installs, opens and plays on the device** is not yet confirmed on an iPhone.
- **Simulator.** `.github/workflows/ios-pr.yml` builds the app for the iPhone simulator, unsigned, on PRs that touch the app. It only checks that it compiles; it is not a way to distribute.

How the release is built: [`release-e-apk-no-github.md`](release-e-apk-no-github.md) (Portuguese).

### Check the downloaded file (SHA-256)

Download the `SHA256SUMS` of the same release, into the same folder as the `.ipa`:

```sh
grep "\.ipa" SHA256SUMS | shasum -a 256 -c            # macOS
sha256sum -c --ignore-missing SHA256SUMS       # Linux
```

`OK` means the file was not altered.

## On a computer or other systems

The project **does not publish** an installer for computers (the desktop build runs only for development, `npm run tauri dev`). A Mac only matters as the machine that signs and installs the `.ipa` on the iPhone. For Android, see [`android.en.md`](android.en.md).
