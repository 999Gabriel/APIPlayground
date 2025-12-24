# Apiox - Local-first API Playground

Apiox is a minimal, local-first API client designed for developers who love CLI, Git, and speed.

## Features
- **Local First**: Requests are saved as `.http` files in your repo.
- **CLI & UI**: Run requests from the terminal or a beautiful local web interface.
- **Git Friendly**: Text-based format makes code reviews easy.
- **Fast**: Built on Node.js and Vite, no Electron bloat.

## Quick Start

1. **Clone & Install**
   ```bash
   git clone https://github.com/your/apiox
   cd apiox
   npm install
   ```

2. **Run (Builds & Starts Server)**
   ```bash
   npm start
   ```
   Now open **[http://localhost:3000](http://localhost:3000)**.

3. *(Optional)* **CLI Mode**
   ```bash
   npm run apiox -- run requests/example.http
   ```

## Usage

### Run Requests (CLI)
Execute `.http` files directly from the terminal.

```bash
# Run a single file
node packages/cli/dist/index.js run requests.http

# With env variables
node packages/cli/dist/index.js run requests.http --env .env
```

### Web Interface
Start the local server to browse and execute requests with a GUI.

```bash
node packages/cli/dist/index.js serve
```
Open [http://localhost:3000](http://localhost:3000).

## File Format (`.http`)

```http
### Get User
GET https://api.example.com/users/1
Authorization: Bearer {{token}}

### Create User
POST https://api.example.com/users
Content-Type: application/json

{
  "name": "Alice"
}
```

## Architecture
- `packages/core`: Shared logic (Parser, Executor, Env).
- `packages/cli`: Terminal commands (`run`, `serve`).
- `packages/ui`: React + Vite frontend.

Built by Antigravity.
