# Autenticación con JWT entre Microservicios

## Descripción

Este proyecto implementa un sistema de autenticación basado en JWT entre microservicios.

Se compone de:

- Auth Service
- Product Service

## Tecnologías

- Node.js
- Express
- JWT
- bcryptjs
- dotenv

## Instalación

### Auth Service

```bash
cd auth-service
npm install
npm run dev
```

### Product Service

```bash
cd product-service
npm install
npm run dev
```

## Endpoints

### Crear usuario

POST

```http
/auth/create-user
```

### Login

POST

```http
/auth/login
```

### Productos protegidos

GET

```http
/products
```

Requiere:

```http
Authorization: Bearer TOKEN
```

## Flujo

1. Crear usuario.
2. Iniciar sesión.
3. Obtener JWT.
4. Consumir endpoint protegido.
5. Validar token.

## Casos de prueba

### Login correcto

200 OK

### Endpoint con token válido

200 OK

### Endpoint sin token

401 Unauthorized

### Endpoint con token inválido

401 Unauthorized
