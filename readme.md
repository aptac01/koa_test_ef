# koa_test_ef

Небольшой бекенд для работы с данными пользователей. 

Стек: typescript, typeorm, mysql, docker.

Тестовое задание для Effective mobile. Описание задания - в task.md

## Установка

### Требования
* Docker
* Docker Compose

Я использовал версию докера с их сайта https://docs.docker.com/engine/

## Деплой

1) Клонировать проект и перейти в папку
```bash
git clone <ссылка на репозиторий>
cd проект
```

2) Скопировать env.example в .env. Настроить параметры в файле .env

Генерация jwt-секрета:
```bash
openssl rand -base64 32
```

3) Запустить образ:
```bash
docker compose up
```

Для разработки удобнее использовать нативно установленный npm:

1) Установка зависимостей:
```bash
npm install --dev
```

2) Запуск дев сервера:
```bash
npm run dev
```

3) На localhost:33060 должен быть доступен сервер mysql c указанными в .env параметрами. 
Как вариант - можно запустить его в отдельном контейнере   

## Документация
**Базовый URL**: `http://localhost:3000`

### 1. Публичные маршруты (без авторизации)

- **`POST /register`**  
  Регистрация нового пользователя.  
  *Метод контроллера*: `UserController.register`

- **`POST /login`**  
  Авторизация пользователя и получение JWT‑токенов (`accessToken`, `refreshToken`).  
  *Метод контроллера*: `UserController.login`

### 2. Защищённые маршруты (требуется авторизация)

- **`GET /users/:id`**  
  Получение данных пользователя по ID.  
  *Middleware*: `authMiddleware`  
  *Метод контроллера*: `UserController.getUserById`

- **`GET /users`**  
  Получение списка всех пользователей (только для админов).  
  *Middleware*: `authMiddleware`, `adminOnly`  
  *Метод контроллера*: `UserController.getAllUsers`

- **`PATCH /users/:id/toggle-status`**  
  Изменение статуса `isActive` пользователя (только для админов).  
  *Middleware*: `authMiddleware`  
  *Метод контроллера*: `UserController.toggleUserStatus`

## Тесты

Ниже — набор `curl`‑запросов для тестирования этого приложения (предполагается, что сервер доступен на `localhost:3000`).

### 1. Регистрация пользователя (`POST /register`)

```bash
`curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Иван Иванов",
    "birthDate": "1990-01-15",
    "email": "ivan@example.com",
    "password": "securepassword123",
    "role": "user"
  }'`
```

**Ожидаемый ответ (201 Created):**
```json
{
  "id": 1,
  "fullName": "Иван Иванов",
  "birthDate": "1990-01-15T00:00:00.000Z",
  "email": "ivan@example.com",
  "role": "user",
  "isActive": true,
  "createdAt": "2026-03-03T10:00:00.000Z",
  "updatedAt": "2026-03-03T10:00:00.000Z"
}
```

### 2. Авторизация (`POST /login`)

```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ivan@example.com",
    "password": "securepassword123"
  }'
```

**Ожидаемый ответ (200 OK):**
```json
{
  "user": {
    "id": 1,
    "fullName": "Иван Иванов",
    "email": "ivan@example.com",
    "role": "user",
    "isActive": true
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTY3ODAwMDAwMCwiZXhwIjoxNjc4MDAzNjAwfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
}
```

### 3. Получение пользователя по ID (`GET /users/1`)


*Требуется токен из `/login`.*

```bash
curl -X GET http://localhost:3000/users/1 \
  -H "Authorization: Bearer eyJhbGci..."
```

**Ожидаемый ответ (200 OK):**
```json
{
  "id": 1,
  "fullName": "Иван Иванов",
  "email": "ivan@example.com",
  "role": "user",
  "isActive": true
}
```

### 4. Получение всех пользователей (`GET /users`)

*Требуется токен и роль `admin`.*

```bash
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer eyJhbGci..."
```

**Ожидаемый ответ (200 OK):**
```json
[
  {
    "id": 1,
    "fullName": "Иван Иванов",
    "email": "ivan@example.com",
    "role": "user",
    "isActive": true
  }
]
```

### 5. Изменение статуса пользователя (`PATCH /users/1/toggle`)

*Требуется токен и роль `admin`.*

```bash
curl -X PATCH http://localhost:3000/users/1/toggle-status \
  -H "Authorization: Bearer eyJhbGci..." \
  -H "Content-Type: application/json" \
  -d '{"isActive": false}'
```

**Ожидаемый ответ (200 OK):**
```json
{
  "id": 1,
  "fullName": "Иван Иванов",
  "email": "ivan@example.com",
  "role": "user",
  "isActive": false
}
```

### 6. Ошибка: неверный пароль при логине

```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ivan@example.com",
    "password": "wrongpassword"
  }'
```

**Ожидаемый ответ (401 Unauthorized):**
```json
{
  "error": "Invalid password"
}
```

### 7. Ошибка: пользователь уже существует


```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Иван Иванов",
    "birthDate": "1990-01-15",
    "email": "ivan@example.com",
    "password": "anotherpassword",
    "role": "user"
  }'
```

**Ожидаемый ответ (400 Bad Request):**
```json
{
  "error": "User with this email already exists"
}
```