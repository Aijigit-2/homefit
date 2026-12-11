# HomeFit

**Your Space. Your Equipment. Your Training.**

Мобильное приложение для персональной тренировочной системы: собственный виртуальный спортзал,
несколько мест тренировок, программы под реально доступное оборудование, AI-тренер и прогресс.

| Часть | Стек |
|---|---|
| `backend/` | Python 3.13, Django 6.1, Django REST Framework, PostgreSQL 16, JWT |
| `mobile/` | React Native, Expo SDK 58, TypeScript, Expo Router, TanStack Query, Zustand |

Статус: этапы 1 (Foundation) и 2 (Equipment & Locations) готовы. План — в [docs/ROADMAP.md](docs/ROADMAP.md).

## Быстрый старт

### Backend через Docker

```bash
docker compose up --build
# API:      http://localhost:8000/api/v1/
# Swagger:  http://localhost:8000/api/v1/docs/
# Админка:  docker compose exec backend python manage.py createsuperuser
```

### Backend локально

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env          # укажите DATABASE_URL своей PostgreSQL
python manage.py migrate      # создаст таблицы и заполнит каталог оборудования
python manage.py runserver
```

Тесты и линтер:

```bash
python -m pytest
ruff check . && ruff format --check .
```

### Мобильное приложение

```bash
cd mobile
cp .env.example .env          # EXPO_PUBLIC_API_URL — адрес backend
npm install
npx expo start
```

## API (v1)

| Модуль | Эндпоинты |
|---|---|
| Auth | `POST auth/register/`, `login/`, `refresh/`, `logout/`, `password-reset/`, `password-reset/confirm/`, `change-password/`, `delete-account/` |
| Profile | `GET/PATCH profile/`, `GET profile/statistics/` |
| Equipment | `GET equipment/categories/`, `GET equipment/catalog/?category=&search=`, CRUD `equipment/` (фильтры `category`, `is_available`, `location`, `search`) |
| Locations | CRUD `locations/`, `POST locations/{id}/equipment/`, `PATCH/DELETE locations/{id}/equipment/{equipment_id}/`, `POST locations/{id}/copy-equipment/` |

Полная схема — `backend/openapi.yml` или Swagger на работающем сервере.

## Безопасность

- Все пользовательские данные изолированы по владельцу: фильтрация queryset + объектная проверка прав.
- Короткоживущий access-токен, ротация и отзыв refresh-токенов; токены в приложении хранятся в SecureStore.
- Ограничение частоты запросов, отдельный жёсткий лимит для авторизации.
- Обязательное согласие на обработку данных, полное удаление аккаунта со всеми данными.
