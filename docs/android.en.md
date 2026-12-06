[Português](android.md) · **English** · [Español](android.es.md)

# Download and install on Android

The app is **independent and unofficial** and is in **closed testing**. Android is the project's main target.

## With a program (store)

**Google Play.** The app is in closed testing on the Play Console, open only to invited testers; there is no public store page yet.

Store link: will be added as soon as the app is released.

## Without a program (straight from GitHub)

1. Open the [Releases](https://github.com/HyakoV3/biblioteca-musical/releases) page and pick the newest version (the one at the top).
2. Download the `bibliotecamusical-<version>.apk` file (the one ending in `.apk`).
3. On the device, allow **installing unknown apps** for the browser or file manager, then tap the `.apk`.
4. When updating, install over the old one. **Do not uninstall**: uninstalling erases the recordings and the downloaded packages.

With a computer and `adb` (USB debugging on): `adb install -r bibliotecamusical-<version>.apk`.

The `.aab` in the same release is **not for installing**: it is the format only the store uses. The full walkthrough is in [`apk-de-teste.en.md`](apk-de-teste.en.md); how the release is built and signed is in the Portuguese [`release-e-apk-no-github.md`](release-e-apk-no-github.md).

### Check the downloaded file (SHA-256)

Also download the `SHA256SUMS` of the same release, into the same folder as the `.apk`:

```sh
sha256sum -c --ignore-missing SHA256SUMS      # Linux
shasum -a 256 -c SHA256SUMS                   # macOS (complains about files you did not download)
```

On Windows (PowerShell): `Get-FileHash .\bibliotecamusical-<version>.apk -Algorithm SHA256` and compare the value with the file's line in `SHA256SUMS`. An `OK` line (or an equal value) means the file was not altered.

## On a computer or other systems

The project **does not publish** an installer for computers. `src-tauri/tauri.conf.json` does not restrict the targets, so the desktop build runs for **development** (`npm run tauri dev`, see the [README](../README.en.md)), but no workflow in `.github/workflows/` builds or publishes an app for Windows, macOS or Linux. There is also no tested way to run the Android app on a computer. None yet.

For the iPhone, see [`ios.en.md`](ios.en.md).
