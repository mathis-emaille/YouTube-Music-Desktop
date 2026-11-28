<p align="center">
  <img src="docs/assets/header.de.svg" alt="YouTube Music Desktop: native YouTube Music App für Windows mit einem Miniplayer, der immer im Vordergrund bleibt" width="100%">
</p>

<h1 align="center">YouTube Music Desktop</h1>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <b>Deutsch</b> ·
  <a href="README.pt-BR.md">Português</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <b>Eine schlanke, native YouTube Music Desktop-App für Windows.</b><br>
  YouTube Music im eigenen Fenster, mit einem Miniplayer, der immer im Vordergrund bleibt (Bild-in-Bild),
  Medientasten, einem Symbol im Infobereich der Taskleiste und automatischen Updates.<br>
  Entwickelt mit Rust und Tauri: kein Electron, ein kleines Installationsprogramm und geringer Speicherverbrauch.
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest">Download</a> ·
  <a href="#funktionen">Funktionen</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#aus-dem-quellcode-kompilieren">Kompilieren</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#unterstützen">Unterstützen</a>
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest"><img src="https://img.shields.io/github/v/release/mathis-emaille/YouTube-Music-Desktop?label=release" alt="Neueste Version"></a>
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases"><img src="https://img.shields.io/github/downloads/mathis-emaille/YouTube-Music-Desktop/total" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D6?logo=windows&logoColor=white" alt="Windows 10 und 11">
  <img src="https://img.shields.io/badge/built%20with-Tauri%202%20%2B%20Rust-24C8DB?logo=tauri&logoColor=white" alt="Entwickelt mit Tauri 2 und Rust">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/mathis-emaille/YouTube-Music-Desktop" alt="Lizenz"></a>
  <a href="https://paypal.me/MathisEma"><img src="https://img.shields.io/badge/PayPal-Projekt%20unterstützen-00457C?logo=paypal&logoColor=white" alt="Auf PayPal unterstützen"></a>
</p>

---

## Funktionen

- **Miniplayer immer im Vordergrund**: ein schwebendes, frei skalierbares Bild-in-Bild-Fenster. Er passt sich jeder
  Größe an: eine vollständige Karte mit Cover, eine kompakte Leiste oder nur Fortschrittsbalken und Wiedergabesteuerung.
- **Alles im Miniplayer**: Startseite mit deinen Mixes, Warteschlange, Playlists, Suche, Songtexte,
  Gefällt mir, Radio, Wiedergabegeschwindigkeit und Sleep-Timer, ohne das Hauptfenster zu öffnen.
- **Natives Fenster**: eigene, in YouTube Music integrierte Titelleiste, schmale Scrollleisten, gespeicherte
  Größe und Position.
- **Echte Windows-App**: erscheint als "YouTube Music" im Lautstärkemixer, im Medien-Overlay, in der Taskleiste
  und bei Alt+Tab. Medientasten funktionieren.
- **Infobereich (System Tray)**: Wiedergabe, Pause, weiter, zurück und Miniplayer über das Tray-Symbol. Option, die
  Musik weiterlaufen zu lassen, wenn das Fenster geschlossen wird.
- **Startet mit Windows** (optional), direkt im Hintergrund.
- **Automatische Updates**: signierte Versionen, in wenigen Sekunden installiert.
- **Schlank**: Tauri nutzt das bereits mit Windows installierte WebView2, daher ist das Installationsprogramm nur
  etwa 2 MB groß.

## Screenshots

<p align="center">
  <img src="docs/assets/screens/de/main-window.webp" alt="Hauptfenster von YouTube Music Desktop mit eigener Titelleiste" width="100%">
  <br><em>Das Hauptfenster: YouTube Music mit nativer Titelleiste (Einstellungen, Mini-Player, Fenstersteuerung).</em>
</p>

<p align="center">
  <img src="docs/assets/screens/de/mini-player.webp" alt="YouTube Music Mini-Player als große Karte, kompakter Player und schmale Leiste" width="100%">
  <br><em>Der Mini-Player im Vordergrund passt sich seiner Größe an, von der großen Karte bis zur schmalen Leiste.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/de/mini-player-panels.webp" alt="Startseite des Mini-Players mit Mixes und Songtext-Ansicht" width="100%">
  <br><em>Startseite und Songtexte, direkt im Mini-Player.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/de/settings.webp" alt="Einstellungsfenster von YouTube Music Desktop" width="100%">
  <br><em>Einstellungen: Sprache, Autostart, Infobereich, Mini-Player, Zoom und Updates.</em>
</p>

<sub>Screenshots mit erfundenen Titeln, Künstlern und Covern. Die App folgt der Sprache deines YouTube-Music-Kontos.</sub>

## Installation

Lade `YouTube Music_x.y.z_x64-setup.exe` aus der
[neuesten Version](https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest) herunter und führe sie aus.
Keine Administratorrechte nötig. Danach aktualisiert sich die App selbst.

Voraussetzungen: Windows 10 oder 11 (WebView2, in Windows 11 enthalten und bei Bedarf automatisch
installiert).

## Tastenkürzel

| Tastenkürzel | Aktion |
|---|---|
| `Ctrl+Alt+P` | Miniplayer öffnen oder schließen |
| `Ctrl+,` | Einstellungen (Hauptfenster) |
| `Space` | Wiedergabe / Pause |
| `←` `→` | Zurück- / vorspulen (`Ctrl` für vorherigen / nächsten Titel) |
| `↑` `↓` | Lautstärke |
| `L` · `M` · `S` · `R` | Gefällt mir · stumm · Zufallswiedergabe · Wiederholen |
| `T` | Immer im Vordergrund |
| `H` · `Q` · `P` · `F` · `Y` | Startseite · Warteschlange · Playlists · Suche · Songtexte |

Alle Tastenkürzel außer den ersten beiden funktionieren im Miniplayer.

## Aus dem Quellcode kompilieren

```
src-tauri/   Rust app (Tauri 2): windows, tray, settings, updater
  inject/    Script injected into YouTube Music (title bar, player bridge, settings)
ui/          Mini player (HTML, CSS, JavaScript, no framework)
scripts/     Release script
```

Voraussetzungen (Windows): [Rust](https://rustup.rs) (MSVC-Toolchain) und die Tauri CLI
(`cargo install tauri-cli --version "^2"`).

```powershell
cd src-tauri
cargo tauri dev      # development
cargo tauri build    # NSIS installer in target/release/bundle/nsis
```

### Eine Version veröffentlichen

```powershell
pwsh scripts/release.ps1 4.0.1
```

Das Skript erhöht die Version, committet, erstellt den Tag `v4.0.1` und pusht. Der GitHub-Workflow
kompiliert, signiert und veröffentlicht dann die Version mit `latest.json` (vom Auto-Updater verwendet), nach manueller
Freigabe in der Umgebung `release`. Benötigte Secrets in dieser Umgebung:
`TAURI_SIGNING_PRIVATE_KEY` und `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

## FAQ

### Ist das eine offizielle YouTube Music App?

Nein. Es ist ein unabhängiges Open-Source-Projekt, das die offizielle YouTube Music Website
(music.youtube.com) in einem nativen Fenster anzeigt. Es steht in keiner Verbindung zu Google oder YouTube.

### Brauche ich ein YouTube Music Premium Abo?

Nein. Du meldest dich wie auf der Website mit deinem Google-Konto an. Premium-Funktionen (keine Werbung, Hintergrundwiedergabe
auf dem Smartphone, Downloads) hängen von deinem eigenen Abo ab.

### Werden meine Daten gesammelt?

Nein. Die App enthält keine Analyse- oder Telemetriefunktionen. Deine Sitzung bleibt auf deinem PC, im WebView2-Profil
der App. Die einzige eigene Netzwerkanfrage ist die Update-Prüfung auf GitHub.

### Warum nicht einfach den Browser oder die PWA nutzen?

Die App bietet, was die Website nicht kann: einen Miniplayer, der immer im Vordergrund bleibt, ein Tray-Symbol, Autostart mit
Windows und die korrekte Erkennung als "YouTube Music" durch Windows.

### Funktioniert es unter macOS oder Linux?

Der Code ist plattformübergreifend (Tauri), aber derzeit wird nur Windows kompiliert und getestet.

## Mitwirken

Issues und Pull Requests sind willkommen.

## Unterstützen

YouTube Music Desktop ist kostenlos und Open Source. Wenn es dir gefällt, kannst du die Entwicklung auf [PayPal](https://paypal.me/MathisEma) unterstützen. Danke!

## Lizenz

Veröffentlicht unter der Lizenz [GNU GPL-3.0](LICENSE).

YouTube und YouTube Music sind Marken der Google LLC. Dieses Projekt steht in keiner Verbindung zu Google und wird
von Google weder unterstützt noch gesponsert.
