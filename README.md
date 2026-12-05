**English** | [Українська](README.uk.md) | [Русский](README.ru.md)

# Laravel + React File Manager

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563eb?style=for-the-badge)](https://kaemf.github.io/laravel-react-file-manager/)

Full-stack web file manager combining a **Laravel 12** REST API backend with a **React 19 + TypeScript** SPA interface. Supports single and batch file operations, including on-the-fly ZIP archive generation for bulk downloads.

> **Live Demo:** [kaemf.github.io/laravel-react-file-manager](https://kaemf.github.io/laravel-react-file-manager/) — runs in interactive browser Demo Mode (virtual `localStorage` + client-side ZIP packaging). Full Laravel API remains completely intact for standard full-stack deployment.

## Stack

- **Backend:** PHP 8.2+, Laravel 12, Laravel Storage, PHP `ZipArchive`, Form Request validation
- **Frontend:** React 19, TypeScript, Material UI 7 (`@mui/material`), Axios

## Features

- Upload, list, count, rename, download, and delete files via REST API
- Batch operations: bulk rename, bulk delete, and bulk download (server-side ZIP packaging via `ZipArchive`)
- Client-side file extension helpers, upload limits, sorting, and mobile-responsive menus

## API Endpoints (`/api/files`)

| Method | Endpoint | Action |
|---|---|---|
| `GET` | `/api/files` | List stored files |
| `GET` | `/api/files/count` | Return total file count |
| `POST` | `/api/files` | Upload file(s) (`FileUploadRequest`) |
| `GET` | `/api/files/download/{name}` | Download a single file |
| `PUT` | `/api/files/update/{name}` | Rename a file (`FileRenameRequest`) |
| `DELETE` | `/api/files/delete/{name}` | Delete a single file |
| `PUT` | `/api/files/bulk/rename` | Rename multiple files (`FileBulkActionRequest`) |
| `DELETE` | `/api/files/bulk/delete` | Delete multiple files (`FileBulkActionRequest`) |
| `GET` | `/api/files/bulk/download` | Bundle selected files into a ZIP archive and stream |

## Repository Structure

```text
Laravel/
├── app/Http/Controllers/Api/FileController.php  # CRUD, bulk actions, ZIP streaming
├── app/Http/Requests/                           # Upload, rename, and bulk validation
├── routes/api.php                               # REST route definitions
└── database/                                    # Migrations & schema
React/
├── src/api/                                     # Typed Axios clients per endpoint
├── src/helpers/                                 # Extension, name truncation, upload limits
└── src/parts/                                   # FileManager UI, Header, responsive menus
```

## Local Setup

### 1. Backend (Laravel)

Requirements: PHP `>= 8.2`, Composer, PHP `zip` extension.

```bash
cd Laravel
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

### 2. Frontend (React)

Requirements: Node.js 18+, npm.

```bash
cd React
npm install
npm start
```

The React dev server runs on `http://localhost:3000` against the Laravel API on `http://127.0.0.1:8000` (override via `REACT_APP_API_URL`, or run standalone UI demo with `REACT_APP_DEMO_MODE=true npm start`).

## License

[MIT](LICENSE)
