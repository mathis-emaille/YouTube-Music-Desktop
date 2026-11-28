<p align="center">
  <img src="docs/assets/header.fr.svg" alt="YouTube Music Desktop : application YouTube Music native pour Windows avec un mini lecteur toujours au premier plan" width="100%">
</p>

<h1 align="center">YouTube Music Desktop</h1>

<p align="center">
  <a href="README.md">English</a> ·
  <b>Français</b> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt-BR.md">Português</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <b>Une application YouTube Music pour PC Windows, légère et native.</b><br>
  YouTube Music dans sa propre fenêtre, avec un mini lecteur toujours au premier plan (picture-in-picture),
  les touches multimédia, une icône dans la zone de notification et des mises à jour automatiques.<br>
  Développée en Rust avec Tauri : sans Electron, un petit installateur et une faible consommation de mémoire.
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest">Télécharger</a> ·
  <a href="#fonctionnalités">Fonctionnalités</a> ·
  <a href="#captures-décran">Captures d'écran</a> ·
  <a href="#compiler-depuis-les-sources">Compiler</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#soutenir">Soutenir</a>
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest"><img src="https://img.shields.io/github/v/release/mathis-emaille/YouTube-Music-Desktop?label=release" alt="Dernière version"></a>
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases"><img src="https://img.shields.io/github/downloads/mathis-emaille/YouTube-Music-Desktop/total" alt="Téléchargements"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D6?logo=windows&logoColor=white" alt="Windows 10 et 11">
  <img src="https://img.shields.io/badge/built%20with-Tauri%202%20%2B%20Rust-24C8DB?logo=tauri&logoColor=white" alt="Développée avec Tauri 2 et Rust">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/mathis-emaille/YouTube-Music-Desktop" alt="Licence"></a>
  <a href="https://paypal.me/MathisEma"><img src="https://img.shields.io/badge/PayPal-Soutenir%20le%20projet-00457C?logo=paypal&logoColor=white" alt="Soutenir sur PayPal"></a>
</p>

---

## Fonctionnalités

- **Mini lecteur toujours au premier plan** : une fenêtre picture-in-picture flottante et redimensionnable. Elle s'adapte
  à toutes les tailles : une carte complète avec la pochette, une barre compacte, ou seulement la barre de progression et les commandes de lecture.
- **Tout depuis le mini lecteur** : accueil avec vos mix, file d'attente, playlists, recherche, paroles,
  j'aime, radio, vitesse de lecture et minuteur de mise en veille, sans ouvrir la fenêtre principale.
- **Fenêtre native** : barre de titre personnalisée intégrée à YouTube Music, barres de défilement fines, taille
  et position mémorisées.
- **Une vraie application Windows** : affichée comme « YouTube Music » dans le mélangeur de volume, l'overlay multimédia, la barre des tâches
  et Alt+Tab. Les touches multimédia fonctionnent.
- **Zone de notification** : lecture, pause, suivant, précédent et mini lecteur depuis l'icône. Option pour continuer
  la musique quand la fenêtre est fermée.
- **Lancement au démarrage de Windows** (optionnel), directement en arrière-plan.
- **Mises à jour automatiques** : versions signées, installées en quelques secondes.
- **Légère** : Tauri utilise WebView2, déjà installé avec Windows, donc l'installateur pèse
  environ 2 Mo.

## Captures d'écran

<p align="center">
  <img src="docs/assets/screens/fr/main-window.webp" alt="Fenêtre principale de YouTube Music Desktop avec sa barre de titre personnalisée" width="100%">
  <br><em>La fenêtre principale : YouTube Music avec une barre de titre native (paramètres, mini lecteur, contrôles de fenêtre).</em>
</p>

<p align="center">
  <img src="docs/assets/screens/fr/mini-player.webp" alt="Mini lecteur YouTube Music en grande carte, en lecteur compact et en barre fine" width="100%">
  <br><em>Le mini lecteur toujours au premier plan s'adapte à sa taille, de la grande carte à la barre fine.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/fr/mini-player-panels.webp" alt="Accueil du mini lecteur avec les mix et panneau des paroles" width="100%">
  <br><em>L'accueil et les paroles, directement depuis le mini lecteur.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/fr/settings.webp" alt="Fenêtre des paramètres de YouTube Music Desktop" width="100%">
  <br><em>Les paramètres : langue, démarrage, zone de notification, mini lecteur, zoom et mises à jour.</em>
</p>

<sub>Captures réalisées avec des titres, artistes et pochettes fictifs. L'app suit la langue de votre compte YouTube Music.</sub>

## Installation

Téléchargez `YouTube Music_x.y.z_x64-setup.exe` depuis la
[dernière version](https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest) et lancez-le.
Aucun droit administrateur n'est nécessaire. L'application se met ensuite à jour toute seule.

Configuration requise : Windows 10 ou 11 (WebView2, inclus dans Windows 11 et installé automatiquement s'il
manque).

## Raccourcis clavier

| Raccourci | Action |
|---|---|
| `Ctrl+Alt+P` | Ouvrir ou fermer le mini lecteur |
| `Ctrl+,` | Paramètres (fenêtre principale) |
| `Space` | Lecture / pause |
| `←` `→` | Reculer / avancer (`Ctrl` pour le titre précédent / suivant) |
| `↑` `↓` | Volume |
| `L` · `M` · `S` · `R` | J'aime · couper le son · lecture aléatoire · répéter |
| `T` | Toujours au premier plan |
| `H` · `Q` · `P` · `F` · `Y` | Accueil · file d'attente · playlists · recherche · paroles |

Les raccourcis autres que les deux premiers fonctionnent dans le mini lecteur.

## Compiler depuis les sources

```
src-tauri/   Rust app (Tauri 2): windows, tray, settings, updater
  inject/    Script injected into YouTube Music (title bar, player bridge, settings)
ui/          Mini player (HTML, CSS, JavaScript, no framework)
scripts/     Release script
```

Prérequis (Windows) : [Rust](https://rustup.rs) (toolchain MSVC) et la CLI Tauri
(`cargo install tauri-cli --version "^2"`).

```powershell
cd src-tauri
cargo tauri dev      # development
cargo tauri build    # NSIS installer in target/release/bundle/nsis
```

### Publier une version

```powershell
pwsh scripts/release.ps1 4.0.1
```

Le script incrémente la version, crée un commit, crée le tag `v4.0.1` et pousse. Le workflow GitHub
compile, signe et publie ensuite la version avec `latest.json` (utilisé par les mises à jour automatiques), après approbation
manuelle dans l'environnement `release`. Secrets requis dans cet environnement :
`TAURI_SIGNING_PRIVATE_KEY` et `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

## FAQ

### Est-ce une application YouTube Music officielle ?

Non. C'est un projet open source indépendant qui affiche le site officiel de YouTube Music
(music.youtube.com) dans une fenêtre native. Il n'est pas affilié à Google ni à YouTube.

### Faut-il un abonnement YouTube Music Premium ?

Non. Vous vous connectez avec votre compte Google comme sur le site. Les fonctionnalités Premium (sans publicité, lecture
en arrière-plan sur mobile, téléchargements) dépendent de votre propre abonnement.

### Mes données sont-elles collectées ?

Non. L'application n'a ni statistiques ni télémétrie. Votre session reste sur votre PC, dans le profil WebView2 de
l'application. La seule requête réseau qui lui est propre est la vérification des mises à jour sur GitHub.

### Pourquoi ne pas simplement utiliser le navigateur ou la PWA ?

L'application ajoute ce que le site ne peut pas faire : un mini lecteur toujours au premier plan, une icône dans la zone de notification, le lancement au démarrage de
Windows et une détection correcte comme « YouTube Music » par Windows.

### Est-ce que ça fonctionne sur macOS ou Linux ?

Le code est multiplateforme (Tauri), mais seul Windows est compilé et testé pour l'instant.

## Contribuer

Les issues et pull requests sont les bienvenues.

## Soutenir

YouTube Music Desktop est gratuit et open source. Si l'app vous plaît, vous pouvez soutenir son développement sur [PayPal](https://paypal.me/MathisEma). Merci !

## Licence

Distribué sous licence [GNU GPL-3.0](LICENSE).

YouTube et YouTube Music sont des marques de Google LLC. Ce projet n'est ni affilié à Google, ni approuvé
ou sponsorisé par Google.
