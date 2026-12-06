[Português](android.md) · **English** · [Español](android.es.md)

# Download and install on Android

The app is **independent and unofficial** and is in **closed testing**. Android is the project's main target.

## With a program (store)

**Google Play.** The app is in closed testing on the Play Console, open only to invited testers; there is no public store page yet.

Store link: will be added as soon as the app is released.

## Without a program (straight from GitHub)

1. Open the [Releases](https://github.com/HyakoV3/biblioteca-musical/releases) page and pick the newest version (the one at the top).
2. Download the `bibliotecamusical-<version>.apk` file (the one ending in `.apk`).
3. On the device, allow **installing unknown apps** for the browser or file manager, then tap the `.apk`. Play Protect may warn that the app is not known (expected for a test APK).
4. When updating, install over the old one. **Do not uninstall**: uninstalling erases the recordings and the downloaded packages.

With a computer and `adb` (USB debugging on): `adb install -r bibliotecamusical-<version>.apk`.

The `.aab` in the same release is **not for installing**: it is the format only the store uses; the `SHA256SUMS` is only for checking the file (see below). How the release is built and signed is in the Portuguese [`release-e-apk-no-github.md`](release-e-apk-no-github.md); the table of versions, sizes and sums is in the Portuguese [`apk-de-teste.md`](apk-de-teste.md).

### Check the downloaded file (SHA-256)

Also download the `SHA256SUMS` of the same release, into the same folder as the `.apk`:

```sh
sha256sum -c --ignore-missing SHA256SUMS      # Linux
grep "\.apk" SHA256SUMS | shasum -a 256 -c            # macOS
```

On Windows (PowerShell): `Get-FileHash .\bibliotecamusical-<version>.apk -Algorithm SHA256` and compare the value with the file's line in `SHA256SUMS`. An `OK` line (or an equal value) means the file was not altered.

## On a computer or other systems

The project **does not publish** an installer for computers. `src-tauri/tauri.conf.json` does not restrict the targets, so the desktop build runs for **development** (`npm run tauri dev`, see the [README](../README.en.md)), but no workflow in `.github/workflows/` builds or publishes an app for Windows, macOS or Linux. There is also no tested way to run the Android app on a computer. None yet.

For the iPhone, see [`ios.en.md`](ios.en.md).
