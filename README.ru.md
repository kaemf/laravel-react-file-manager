[English](README.md) | [Українська](README.uk.md) | **Русский**

# Laravel + React File Manager

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563eb?style=for-the-badge)](https://kaemf.github.io/laravel-react-file-manager/)

Full-stack веб-файловый менеджер: REST API на **Laravel 12** и SPA-интерфейс на **React 19 + TypeScript**. Поддерживает одиночные и пакетные операции с файлами, включая сборку ZIP-архивов на лету для массового скачивания.

> **Live Demo:** [kaemf.github.io/laravel-react-file-manager](https://kaemf.github.io/laravel-react-file-manager/) — интерактивный Demo Mode прямо в браузере (`localStorage` + клиентская сборка ZIP). Полноценный Laravel API полностью сохранён для обычного full-stack деплоя.

## Стек

- **Backend:** PHP 8.2+, Laravel 12, Laravel Storage, PHP `ZipArchive`, валидация через Form Request
- **Frontend:** React 19, TypeScript, Material UI 7 (`@mui/material`), Axios

## Возможности

- Загрузка, список, подсчёт, переименование, скачивание и удаление файлов через REST API
- Пакетные операции: массовое переименование, удаление и скачивание (серверная упаковка в ZIP через `ZipArchive`)
- Хелперы расширений, лимитов загрузки, сортировки и адаптивное меню

## API-эндпоинты (`/api/files`)

| Метод | Эндпоинт | Действие |
|---|---|---|
| `GET` | `/api/files` | Список файлов |
| `GET` | `/api/files/count` | Общее количество файлов |
| `POST` | `/api/files` | Загрузка файлов (`FileUploadRequest`) |
| `GET` | `/api/files/download/{name}` | Скачивание одного файла |
| `PUT` | `/api/files/update/{name}` | Переименование файла (`FileRenameRequest`) |
| `DELETE` | `/api/files/delete/{name}` | Удаление одного файла |
| `PUT` | `/api/files/bulk/rename` | Массовое переименование (`FileBulkActionRequest`) |
| `DELETE` | `/api/files/bulk/delete` | Массовое удаление (`FileBulkActionRequest`) |
| `GET` | `/api/files/bulk/download` | Сборка выбранных файлов в ZIP и отдача потоком |

## Локальный запуск

### 1. Backend (Laravel)

```bash
cd Laravel
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

### 2. Frontend (React)

```bash
cd React
npm install
npm start
```

Фронтенд работает на `http://localhost:3000`, бэкенд — на `http://127.0.0.1:8000` (URL можно задать через `REACT_APP_API_URL`, либо запустить автономное демо: `REACT_APP_DEMO_MODE=true npm start`).

## Лицензия

[MIT](LICENSE)
