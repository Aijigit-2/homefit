# HomeFit — мобильное приложение

React Native + Expo SDK 58 + TypeScript, навигация на Expo Router.

## Запуск

```bash
cp .env.example .env        # укажите адрес backend
npm install
npx expo start              # затем a — Android, i — iOS, w — web
```

Backend должен быть запущен (см. корневой README).

## Структура

```
src/
  app/                  экраны (Expo Router, каждый файл — маршрут)
    (auth)/             приветствие, вход, регистрация, восстановление пароля
    onboarding/         онбординг из 6 шагов
    (tabs)/             5 вкладок: Главная, Тренировки, Спортзал, Прогресс, Профиль
    equipment/          добавление, карточка, форма оборудования
    locations/          список, карточка, форма локации
    profile/            физический профиль, безопасность
  api/                  HTTP-клиент с JWT и автообновлением токена, типы, хуки TanStack Query
  components/ui/        дизайн-система: Button, Input, Card, Chip, Stepper, состояния…
  features/             составные компоненты по модулям
  store/                Zustand: состояние авторизации
  theme/                токены дизайна (цвета, отступы, типографика)
  lib/                  хранилище токенов (SecureStore), подписи, утилиты
```

Доступ к экранам разграничен `Stack.Protected`: без входа — только `(auth)`,
без завершённого онбординга — только `onboarding`.

## Проверки

```bash
npm run typecheck
npm run lint
```
