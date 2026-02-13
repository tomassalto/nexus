# Nexus

A modern, offline-first desktop API client built with Electron, React, and TypeScript. Test, organize, and manage your HTTP requests with a clean and intuitive interface — no account required, no cloud dependency.

---

## Features

- **HTTP Requests** — Send GET, POST, PUT, DELETE, and PATCH requests with full control over headers, body, query params, and authentication.
- **Projects** — Organize your work into separate projects, each with its own collections, history, and environments.
- **Collections & Folders** — Group related requests into named collections with nested folders, similar to Postman.
- **Environment Variables** — Define reusable variables like `{{base_url}}` or `{{token}}` and use them across URLs, headers, and bodies.
- **Authentication Helper** — Quickly configure Bearer Token, Basic Auth, or API Key authentication without manually setting headers.
- **Multiple Body Formats** — Support for JSON, XML, plain text, and multipart/form-data with a visual key-value editor.
- **Code Generation** — Generate equivalent code for any request in cURL, JavaScript fetch, Python requests, or Axios.
- **Syntax Highlighting** — JSON responses are beautifully highlighted with color-coded syntax.
- **Import & Export** — Export your collections as JSON files and import existing Postman collections (v2.1 format).
- **Resizable Panels** — Drag to resize the request/response panels to fit your workflow.
- **Dark & Light Mode** — Toggle between themes from the settings panel.
- **Bilingual UI** — Full support for English and Spanish, switchable at any time.
- **Custom Fonts** — Choose your preferred font for the entire interface.
- **Fully Offline** — All data is stored locally on your machine. No sign-ups, no servers, no telemetry.

---

## Screenshots

> _Coming soon_

---

## Tech Stack

| Layer     | Technology                                      |
| --------- | ----------------------------------------------- |
| Framework | [Electron](https://www.electronjs.org/)         |
| Frontend  | [React 19](https://react.dev/)                  |
| Language  | [TypeScript 5](https://www.typescriptlang.org/) |
| Styling   | [Tailwind CSS 4](https://tailwindcss.com/)      |
| Bundler   | [electron-vite](https://electron-vite.org/)     |
| Packaging | [electron-builder](https://www.electron.build/) |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [npm](https://www.npmjs.com/) >= 9 (comes with Node.js)

### Installation

```bash
# Clone the repository
git clone https://github.com/tomassalto/nexus.git
cd nexus

# Install dependencies
npm install
```

### Development

```bash
# Start the app in development mode with hot reload
npm run dev
```

### Build

```bash
# Build for Windows
npm run build:win

# Build for macOS
npm run build:mac

# Build for Linux
npm run build:linux
```

The packaged application will be output to the `dist/` folder.

---

## Project Structure

```
src/
├── main/                # Main process (Node.js) — system access, IPC handlers
│   └── index.ts
├── preload/             # Preload script — secure bridge between main and renderer
│   ├── index.ts
│   └── index.d.ts
└── renderer/            # Renderer process (React) — UI and user interaction
    └── src/
        ├── App.tsx              # Root component, routing, state management
        ├── types/index.ts       # TypeScript interfaces and type definitions
        ├── i18n/translations.ts # English/Spanish translations
        ├── contexts/            # React contexts (settings, theme, language)
        └── components/          # UI components
```

---

## How It Works

Nexus follows Electron's multi-process architecture:

1. **Main Process** — Runs in Node.js. Handles HTTP requests (bypassing CORS), file system operations, and native OS dialogs.
2. **Renderer Process** — Runs in Chromium. Contains the React UI that the user interacts with.
3. **Preload Script** — Acts as a secure bridge, exposing only specific functions from the main process to the renderer via `contextBridge`.

All data (projects, collections, history, environments) is persisted as JSON files in the system's app data directory.

---

## Scripts

| Command               | Description                                          |
| --------------------- | ---------------------------------------------------- |
| `npm run dev`         | Start in development mode with hot reload            |
| `npm run build`       | Type-check and build for production                  |
| `npm run build:win`   | Build and package for Windows (.exe)                 |
| `npm run build:mac`   | Build and package for macOS (.dmg)                   |
| `npm run build:linux` | Build and package for Linux (.AppImage, .deb, .snap) |
| `npm run lint`        | Run ESLint                                           |
| `npm run format`      | Format code with Prettier                            |
| `npm run typecheck`   | Run TypeScript type checking                         |

---

## License

MIT

---

<p align="center">
  Built with Electron + React + TypeScript
</p>
