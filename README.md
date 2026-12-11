# Clicker Project 💻

Um jogo de clicker disponível em duas versões no mesmo repositório:
- **`web/`**: Versão web em **Next.js + TypeScript + Tailwind CSS** com estética **Retro Terminal / Cyberpunk**.
- **`C/`**: Versão original em C para terminal.

🔗 **Jogar online (GitHub Pages):** https://rafaelmm16.github.io/Clicker-Project/

## 🚀 Funcionalidades

- **Mecânica de Clicker**: Acumule "Bits" clicando ou segurando o botão/teclas (`0`, `1` ou `Espaço` na versão web), com **Críticos**, **Combo**, **Overclock (2x)** e habilidade ativa **Pulso EMP (`E`)**.
- **Loja de Upgrades**:
  - **Versão Web**: 20 upgrades em ordem de progressão (do *Disquete* até a *Singularidade OS*), com compra em lote (`1x`, `10x`, `MAX`), filtros por categoria e escalonamento dinâmico (`+15%` por compra).
  - **Versão C**: 8 itens clássicos de hardware (do *Disquete* ao *Mainframe*).
- **Eventos Aleatórios e Produção Offline (Web)**: Capture *Pacotes Criptografados* e *Glitches* temporários para Frenesi `5x` ou chuva de Bits, e continue minerando offline com Auto-Clickers por até 8 horas.
- **Sistema de Ascensão / Prestígio**: Acumule pontos de prestígio e ascenda para ganhar multiplicador global permanente (`+25%` por nível) e pontos para desbloquear **8 habilidades permanentes** na versão web.
- **Conquistas, Tiers e Telemetria**: 16 conquistas na versão web (8 na versão em C), evolução visual de tier do PC e efeitos sonoros retrô via Web Audio API.
- **Salvar, Carregar e Backup**: Persistência binária (`save.dat`) na versão em C; auto-save otimizado via `localStorage` com **Exportar / Importar código de save** na versão web.
- **Nome de PC Personalizável**: Dê um nome único ao seu computador no jogo.

---

## 🌐 Versão Web (Next.js + Tailwind CSS)

### Pré-requisitos
- **Node.js 20+** e **npm**

### Executar em desenvolvimento
```bash
cd web
npm install
npm run dev
```

Depois, abra `http://localhost:3000` no navegador.

### Testes e Lint
```bash
cd web
npm test
npm run lint
```

### Build estático (GitHub Pages)
```bash
cd web
npm run build
```

Os arquivos estáticos são gerados em `web/out/`.

### ☁️ Deploy no GitHub Pages

O projeto já possui deploy automático configurado via GitHub Actions em [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):

1. No repositório do GitHub, acesse **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Faça `git push` para a branch `master` (ou `main`). O workflow compilará o app Next.js em modo estático com `basePath: "/Clicker-Project"` e publicará automaticamente em `https://rafaelmm16.github.io/Clicker-Project/`.

---

## 🛠️ Versão Terminal (C)

### Pré-requisitos
- **GCC** (MinGW/MSYS2 no Windows, ou pacote padrão no Linux/macOS)

### Compilação e Execução
```bash
cd C
gcc -Wall -Wextra -Wpedantic -std=c11 -g3 main.c player.c ui.c shop.c game.c save_load.c -o clicker
```

**No Windows:**
```bash
.\clicker.exe
```

**No Linux ou macOS:**
```bash
./clicker
```

---

## 📂 Estrutura do Projeto

- `.github/workflows/deploy-pages.yml`: Pipeline de build e deploy automático no GitHub Pages.
- `C/`: Código-fonte modular em C (`main.c`, `clicker.h`, `player.*`, `ui.*`, `shop.*`, `game.*`, `save_load.*`).
- `web/`: Aplicação Next.js + Tailwind CSS:
  - `web/next.config.ts`: Configuração de export estático (`output: "export"`) e `basePath` para o GitHub Pages.
  - `web/src/lib/game.ts`: Motor do jogo, regras, 20 upgrades, 16 conquistas, habilidades de prestígio, produção offline e backup de save.
  - `web/src/lib/game.test.ts`: Testes unitários do motor e da economia do jogo.
  - `web/src/lib/sound.ts`: Sintetizador de efeitos sonoros retrô via Web Audio API.
  - `web/src/hooks/useClickerGame.ts`: Hook de estado, auto-save otimizado, atalhos/disparo contínuo, eventos e notificações.
  - `web/src/components/`: Componentes da interface (`HeaderBar`, `ClickerCore`, `ShopPanel`, `AscensionPanel`, `AchievementsStatsPanel`, `OfflineModal`, `ToastContainer`).
  - `web/src/app/page.tsx`: Página principal do jogo.
