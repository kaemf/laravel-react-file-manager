[English](README.md) | **Українська** | [Русский](README.ru.md)

# Laravel + React File Manager

Full-stack вебовий файловий менеджер: REST API на **Laravel 12** та SPA-інтерфейс на **React 19 + TypeScript**. Підтримує одиночні та пакетні операції з файлами, зокрема формування ZIP-архівів на льоту для масового завантаження.

## Стек

- **Backend:** PHP 8.2+, Laravel 12, Laravel Storage, PHP `ZipArchive`, валідація через Form Request
- **Frontend:** React 19, TypeScript, Material UI 7 (`@mui/material`), Axios

## Можливості

- Завантаження, перегляд списку, підрахунок, перейменування, скачування та видалення файлів через REST API
- Пакетні дії: масове перейменування, масове видалення та масове завантаження (серверна архівація у ZIP через `ZipArchive`)
- Хелпери для розширень, обмежень завантаження, сортування та адаптивного меню

## API-ендпоінти (`/api/files`)

| Метод | Ендпоінт | Дія |
|---|---|---|
| `GET` | `/api/files` | Список файлів |
| `GET` | `/api/files/count` | Загальна кількість файлів |
| `POST` | `/api/files` | Завантаження файлів (`FileUploadRequest`) |
| `GET` | `/api/files/download/{name}` | Скачування одного файлу |
| `PUT` | `/api/files/update/{name}` | Перейменування файлу (`FileRenameRequest`) |
| `DELETE` | `/api/files/delete/{name}` | Видалення одного файлу |
| `PUT` | `/api/files/bulk/rename` | Масове перейменування (`FileBulkActionRequest`) |
| `DELETE` | `/api/files/bulk/delete` | Масове видалення (`FileBulkActionRequest`) |
| `GET` | `/api/files/bulk/download` | Пакування вибраних файлів у ZIP і віддача потоком |

## Локальний запуск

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

Фронтенд працює на `http://localhost:3000`, бекенд — на `http://127.0.0.1:8000`.

## Ліцензія

[MIT](LICENSE)
