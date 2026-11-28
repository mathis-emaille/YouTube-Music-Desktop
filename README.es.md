<p align="center">
  <img src="docs/assets/header.es.svg" alt="YouTube Music Desktop: aplicación nativa de YouTube Music para Windows con un mini reproductor siempre visible" width="100%">
</p>

<h1 align="center">YouTube Music Desktop</h1>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.fr.md">Français</a> ·
  <b>Español</b> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt-BR.md">Português</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <b>Una aplicación de escritorio de YouTube Music para Windows, ligera y nativa.</b><br>
  YouTube Music en su propia ventana, con un mini reproductor siempre visible (picture-in-picture),
  teclas multimedia, un icono en la bandeja del sistema y actualizaciones automáticas.<br>
  Hecha con Rust y Tauri: sin Electron, un instalador pequeño y bajo consumo de memoria.
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest">Descargar</a> ·
  <a href="#características">Características</a> ·
  <a href="#capturas-de-pantalla">Capturas de pantalla</a> ·
  <a href="#compilar-desde-el-código-fuente">Compilar</a> ·
  <a href="#preguntas-frecuentes">Preguntas frecuentes</a> ·
  <a href="#apoyar">Apoyar</a>
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest"><img src="https://img.shields.io/github/v/release/mathis-emaille/YouTube-Music-Desktop?label=release" alt="Última versión"></a>
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases"><img src="https://img.shields.io/github/downloads/mathis-emaille/YouTube-Music-Desktop/total" alt="Descargas"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D6?logo=windows&logoColor=white" alt="Windows 10 y 11">
  <img src="https://img.shields.io/badge/built%20with-Tauri%202%20%2B%20Rust-24C8DB?logo=tauri&logoColor=white" alt="Hecha con Tauri 2 y Rust">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/mathis-emaille/YouTube-Music-Desktop" alt="Licencia"></a>
  <a href="https://paypal.me/MathisEma"><img src="https://img.shields.io/badge/PayPal-Apoyar%20el%20proyecto-00457C?logo=paypal&logoColor=white" alt="Apoyar en PayPal"></a>
</p>

---

## Características

- **Mini reproductor siempre visible**: una ventana picture-in-picture flotante y redimensionable. Se adapta a cualquier
  tamaño: una tarjeta completa con la portada, una barra compacta o solo la barra de progreso y los controles.
- **Todo desde el mini reproductor**: inicio con tus mixes, cola, playlists, búsqueda, letras,
  me gusta, radio, velocidad de reproducción y temporizador de apagado, sin abrir la ventana principal.
- **Ventana nativa**: barra de título personalizada integrada con YouTube Music, barras de desplazamiento finas,
  tamaño y posición recordados.
- **Una aplicación de Windows de verdad**: aparece como "YouTube Music" en el mezclador de volumen, el control multimedia, la barra de tareas
  y Alt+Tab. Las teclas multimedia funcionan.
- **Bandeja del sistema**: reproducir, pausar, siguiente, anterior y mini reproductor desde el icono. Opción para que
  la música siga sonando al cerrar la ventana.
- **Se inicia con Windows** (opcional), directamente en segundo plano.
- **Actualizaciones automáticas**: versiones firmadas, instaladas en pocos segundos.
- **Ligera**: Tauri usa WebView2, ya instalado con Windows, así que el instalador pesa
  unos 2 MB.

## Capturas de pantalla

<p align="center">
  <img src="docs/assets/screens/es/main-window.webp" alt="Ventana principal de YouTube Music Desktop con barra de título personalizada" width="100%">
  <br><em>La ventana principal: YouTube Music con una barra de título nativa (configuración, minirreproductor, controles de ventana).</em>
</p>

<p align="center">
  <img src="docs/assets/screens/es/mini-player.webp" alt="Minirreproductor de YouTube Music como tarjeta grande, reproductor compacto y barra fina" width="100%">
  <br><em>El minirreproductor siempre visible se adapta a su tamaño, de una tarjeta grande a una barra fina.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/es/mini-player-panels.webp" alt="Página principal del minirreproductor con mixes y panel de letras" width="100%">
  <br><em>La página principal y las letras, directamente desde el minirreproductor.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/es/settings.webp" alt="Ventana de configuración de YouTube Music Desktop" width="100%">
  <br><em>Configuración: idioma, inicio, bandeja, minirreproductor, zoom y actualizaciones.</em>
</p>

<sub>Capturas hechas con títulos, artistas y portadas ficticios. La app sigue el idioma de tu cuenta de YouTube Music.</sub>

## Instalación

Descarga `YouTube Music_x.y.z_x64-setup.exe` desde la
[última versión](https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest) y ejecútalo.
No necesitas permisos de administrador. Después, la aplicación se actualiza sola.

Requisitos: Windows 10 u 11 (WebView2, incluido en Windows 11 e instalado automáticamente si
falta).

## Atajos de teclado

| Atajo | Acción |
|---|---|
| `Ctrl+Alt+P` | Abrir o cerrar el mini reproductor |
| `Ctrl+,` | Configuración (ventana principal) |
| `Space` | Reproducir / pausar |
| `←` `→` | Retroceder / avanzar (`Ctrl` para la canción anterior / siguiente) |
| `↑` `↓` | Volumen |
| `L` · `M` · `S` · `R` | Me gusta · silenciar · aleatorio · repetir |
| `T` | Siempre visible |
| `H` · `Q` · `P` · `F` · `Y` | Inicio · cola · playlists · búsqueda · letras |

Todos los atajos salvo los dos primeros funcionan en el mini reproductor.

## Compilar desde el código fuente

```
src-tauri/   Rust app (Tauri 2): windows, tray, settings, updater
  inject/    Script injected into YouTube Music (title bar, player bridge, settings)
ui/          Mini player (HTML, CSS, JavaScript, no framework)
scripts/     Release script
```

Requisitos (Windows): [Rust](https://rustup.rs) (toolchain MSVC) y la CLI de Tauri
(`cargo install tauri-cli --version "^2"`).

```powershell
cd src-tauri
cargo tauri dev      # development
cargo tauri build    # NSIS installer in target/release/bundle/nsis
```

### Publicar una versión

```powershell
pwsh scripts/release.ps1 4.0.1
```

El script sube la versión, hace commit, crea la etiqueta `v4.0.1` y hace push. Después, el workflow de GitHub
compila, firma y publica la versión con `latest.json` (usado por el actualizador automático), tras la aprobación
manual en el entorno `release`. Secretos necesarios en este entorno:
`TAURI_SIGNING_PRIVATE_KEY` y `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

## Preguntas frecuentes

### ¿Es una aplicación oficial de YouTube Music?

No. Es un proyecto independiente de código abierto que muestra el sitio web oficial de YouTube Music
(music.youtube.com) en una ventana nativa. No está afiliado a Google ni a YouTube.

### ¿Necesito una suscripción a YouTube Music Premium?

No. Inicias sesión con tu cuenta de Google como en el sitio web. Las funciones Premium (sin anuncios, reproducción
en segundo plano en el móvil, descargas) dependen de tu propia suscripción.

### ¿Se recopilan mis datos?

No. La aplicación no tiene analíticas ni telemetría. Tu sesión se queda en tu PC, en el perfil WebView2 de
la aplicación. La única petición de red propia es la comprobación de actualizaciones en GitHub.

### ¿Por qué no usar simplemente el navegador o la PWA?

La aplicación añade lo que el sitio web no puede hacer: un mini reproductor siempre visible, un icono en la bandeja, el inicio con
Windows y una detección correcta como "YouTube Music" por parte de Windows.

### ¿Funciona en macOS o Linux?

El código es multiplataforma (Tauri), pero por ahora solo se compila y prueba en Windows.

## Contribuir

Los issues y pull requests son bienvenidos.

## Apoyar

YouTube Music Desktop es gratuito y de código abierto. Si te gusta, puedes apoyar su desarrollo en [PayPal](https://paypal.me/MathisEma). ¡Gracias!

## Licencia

Distribuido bajo la licencia [GNU GPL-3.0](LICENSE).

YouTube y YouTube Music son marcas comerciales de Google LLC. Este proyecto no está afiliado, respaldado
ni patrocinado por Google.
