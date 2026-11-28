<p align="center">
  <img src="docs/assets/header.pt-BR.svg" alt="YouTube Music Desktop: app nativo do YouTube Music para Windows com um mini player sempre no topo" width="100%">
</p>

<h1 align="center">YouTube Music Desktop</h1>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <b>Português</b> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <b>Um app de desktop do YouTube Music para Windows, leve e nativo.</b><br>
  O YouTube Music em uma janela própria, com um mini player sempre no topo (picture-in-picture),
  teclas de mídia, um ícone na bandeja do sistema e atualizações automáticas.<br>
  Feito com Rust e Tauri: sem Electron, um instalador pequeno e baixo uso de memória.
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest">Baixar</a> ·
  <a href="#recursos">Recursos</a> ·
  <a href="#capturas-de-tela">Capturas de tela</a> ·
  <a href="#compilar-a-partir-do-código-fonte">Compilar</a> ·
  <a href="#perguntas-frequentes">Perguntas frequentes</a> ·
  <a href="#apoiar">Apoiar</a>
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest"><img src="https://img.shields.io/github/v/release/mathis-emaille/YouTube-Music-Desktop?label=release" alt="Última versão"></a>
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases"><img src="https://img.shields.io/github/downloads/mathis-emaille/YouTube-Music-Desktop/total" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D6?logo=windows&logoColor=white" alt="Windows 10 e 11">
  <img src="https://img.shields.io/badge/built%20with-Tauri%202%20%2B%20Rust-24C8DB?logo=tauri&logoColor=white" alt="Feito com Tauri 2 e Rust">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/mathis-emaille/YouTube-Music-Desktop" alt="Licença"></a>
  <a href="https://paypal.me/MathisEma"><img src="https://img.shields.io/badge/PayPal-Apoiar%20o%20projeto-00457C?logo=paypal&logoColor=white" alt="Apoiar no PayPal"></a>
</p>

---

## Recursos

- **Mini player sempre no topo**: uma janela picture-in-picture flutuante e redimensionável. Ele se adapta a qualquer
  tamanho: um card completo com a capa, uma barra compacta ou só a barra de progresso e os controles.
- **Tudo pelo mini player**: página inicial com seus mixes, fila, playlists, busca, letras,
  curtir, rádio, velocidade de reprodução e timer de desligamento, sem abrir a janela principal.
- **Janela nativa**: barra de título personalizada integrada ao YouTube Music, barras de rolagem finas, tamanho
  e posição memorizados.
- **Um app de Windows de verdade**: aparece como "YouTube Music" no mixer de volume, no controle de mídia, na barra de tarefas
  e no Alt+Tab. As teclas de mídia funcionam.
- **Bandeja do sistema**: tocar, pausar, próxima, anterior e mini player pelo ícone da bandeja. Opção para manter
  a música tocando quando a janela é fechada.
- **Inicia com o Windows** (opcional), direto em segundo plano.
- **Atualizações automáticas**: versões assinadas, instaladas em poucos segundos.
- **Leve**: o Tauri usa o WebView2 que já vem instalado no Windows, então o instalador tem
  cerca de 2 MB.

## Capturas de tela

<p align="center">
  <img src="docs/assets/screens/pt-BR/main-window.webp" alt="Janela principal do YouTube Music Desktop com barra de título personalizada" width="100%">
  <br><em>A janela principal: YouTube Music com uma barra de título nativa (configurações, miniplayer, controles da janela).</em>
</p>

<p align="center">
  <img src="docs/assets/screens/pt-BR/mini-player.webp" alt="Miniplayer do YouTube Music como cartão grande, player compacto e barra fina" width="100%">
  <br><em>O miniplayer sempre visível se adapta ao tamanho, de um cartão grande a uma barra fina.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/pt-BR/mini-player-panels.webp" alt="Início do miniplayer com mixes e painel de letras" width="100%">
  <br><em>O início e as letras, direto do miniplayer.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/pt-BR/settings.webp" alt="Janela de configurações do YouTube Music Desktop" width="100%">
  <br><em>Configurações: idioma, inicialização, bandeja, miniplayer, zoom e atualizações.</em>
</p>

<sub>Capturas feitas com títulos, artistas e capas fictícios. O app segue o idioma da sua conta do YouTube Music.</sub>

## Instalação

Baixe `YouTube Music_x.y.z_x64-setup.exe` na
[versão mais recente](https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest) e execute.
Não precisa de permissão de administrador. Depois, o app se atualiza sozinho.

Requisitos: Windows 10 ou 11 (WebView2, incluído no Windows 11 e instalado automaticamente se
estiver faltando).

## Atalhos de teclado

| Atalho | Ação |
|---|---|
| `Ctrl+Alt+P` | Abrir ou fechar o mini player |
| `Ctrl+,` | Configurações (janela principal) |
| `Space` | Tocar / pausar |
| `←` `→` | Voltar / avançar (`Ctrl` para faixa anterior / próxima) |
| `↑` `↓` | Volume |
| `L` · `M` · `S` · `R` | Curtir · silenciar · aleatório · repetir |
| `T` | Sempre no topo |
| `H` · `Q` · `P` · `F` · `Y` | Início · fila · playlists · busca · letras |

Todos os atalhos, exceto os dois primeiros, funcionam no mini player.

## Compilar a partir do código-fonte

```
src-tauri/   Rust app (Tauri 2): windows, tray, settings, updater
  inject/    Script injected into YouTube Music (title bar, player bridge, settings)
ui/          Mini player (HTML, CSS, JavaScript, no framework)
scripts/     Release script
```

Requisitos (Windows): [Rust](https://rustup.rs) (toolchain MSVC) e a CLI do Tauri
(`cargo install tauri-cli --version "^2"`).

```powershell
cd src-tauri
cargo tauri dev      # development
cargo tauri build    # NSIS installer in target/release/bundle/nsis
```

### Publicando uma versão

```powershell
pwsh scripts/release.ps1 4.0.1
```

O script atualiza a versão, faz o commit, cria a tag `v4.0.1` e faz o push. Em seguida, o workflow do GitHub
compila, assina e publica a versão com `latest.json` (usado pelo atualizador automático), após aprovação
manual no ambiente `release`. Secrets necessários nesse ambiente:
`TAURI_SIGNING_PRIVATE_KEY` e `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

## Perguntas frequentes

### Este é um app oficial do YouTube Music?

Não. É um projeto open source independente que exibe o site oficial do YouTube Music
(music.youtube.com) em uma janela nativa. Não tem vínculo com o Google nem com o YouTube.

### Preciso de uma assinatura do YouTube Music Premium?

Não. Você entra com sua conta Google como no site. Os recursos Premium (sem anúncios, reprodução em
segundo plano no celular, downloads) dependem da sua própria assinatura.

### Meus dados são coletados?

Não. O app não tem análises nem telemetria. Sua sessão fica no seu PC, no perfil WebView2 do
app. A única requisição de rede própria é a verificação de atualizações no GitHub.

### Por que não usar simplesmente o navegador ou o PWA?

O app adiciona o que o site não consegue fazer: um mini player sempre no topo, um ícone na bandeja, inicialização com o
Windows e a identificação correta como "YouTube Music" pelo Windows.

### Funciona no macOS ou no Linux?

O código é multiplataforma (Tauri), mas por enquanto só o Windows é compilado e testado.

## Como contribuir

Issues e pull requests são bem-vindos.

## Apoiar

O YouTube Music Desktop é gratuito e de código aberto. Se você gosta dele, pode apoiar o desenvolvimento pelo [PayPal](https://paypal.me/MathisEma). Obrigado!

## Licença

Distribuído sob a licença [GNU GPL-3.0](LICENSE).

YouTube e YouTube Music são marcas registradas da Google LLC. Este projeto não tem vínculo com o Google
nem é endossado ou patrocinado por ele.
