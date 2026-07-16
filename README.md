# TP: Encriptar, Desencriptar y Validar Tokens JWT

## Estructura de carpetas

```
jwt-tp/
├── package.json
├── tsconfig.json
├── jest.config.js
├── .env.example
├── src/
│   ├── app.ts                     # Configuración de Express
│   ├── server.ts                  # Punto de entrada (levanta el server)
│   ├── services/
│   │   └── JwtService.ts          # generateToken / verifyToken / decodeToken
│   ├── middleware/
│   │   └── authMiddleware.ts      # Protege rutas validando el Bearer token
│   ├── routes/
│   │   └── authRoutes.ts          # POST /api/auth/login, GET /api/auth/profile
│   └── types/
│       ├── User.ts
│       └── JwtPayload.ts
└── tests/
    ├── JwtService.test.ts         # Tests unitarios del servicio
    └── authRoutes.test.ts         # Tests de integración de la ruta protegida
```

## Cómo correrlo localmente

```bash
cd jwt-tp
npm install
cp .env.example .env

# Correr los tests
npm test

# Levantar el servidor
npm run dev
```

### Probar la ruta protegida manualmente

```bash
# 1) Obtener un token (simula login)
curl -X POST http://localhost:3000/api/auth/login

# 2) Usar el token para acceder al perfil
curl http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer <TOKEN_OBTENIDO>"
```

Respuesta esperada:

```json
{ "id": 1, "email": "test@mail.com", "role": "USER" }
```

> Nota: al correr `npm test` en tu máquina vas a ver algo como:
>
> ```
> PASS  tests/JwtService.test.ts
> PASS  tests/authRoutes.test.ts
>   JwtService
>     generateToken
>       ✓ debe generar un token correctamente (string no vacío)
>       ✓ el token generado debe contener el email del usuario
>       ✓ el token generado debe contener el id del usuario
>       ✓ el token generado debe tener un tiempo de expiración (exp)
>     verifyToken
>       ✓ debe verificar correctamente un token válido
>       ✓ debe rechazar un token modificado
>       ✓ debe rechazar un token vencido
>       ✓ debe rechazar un token firmado con otra clave secreta
>     decodeToken
>       ✓ debe decodificar el token y permitir leer su información
>       ✓ debe devolver null si el token es inválido
>   GET /api/auth/profile
>     ✓ debe devolver 401 si no se envía token
>     ✓ debe devolver 401 si el token es inválido
>     ✓ debe devolver los datos del usuario si el token es válido
>
> Test Suites: 2 passed, 2 total
> Tests:       13 passed, 13 total
> ```
>
> Esa captura de consola es la que tenés que adjuntar en la entrega (Parte 5 del enunciado).

---

## Parte 6: Preguntas teóricas

**1. ¿Qué diferencia hay entre decodificar y verificar un JWT?**

Decodificar (`decodeToken`) simplemente lee el contenido del payload, que está en Base64, sin comprobar nada: no chequea la firma ni si el token expiró. Cualquiera puede decodificar un JWT sin conocer la clave secreta, porque el payload no está encriptado, solo codificado. Verificar (`verifyToken`), en cambio, además de leer el contenido, recalcula la firma usando la clave secreta y la compara con la firma del token, y valida la fecha de expiración. Solo si todo coincide se considera el token auténtico y vigente. En resumen: decodificar = leer, verificar = leer + confiar.

**2. ¿Por qué no conviene guardar la contraseña dentro del token?**

Porque el payload de un JWT no está encriptado, solo codificado en Base64, así que cualquiera que intercepte el token (por ejemplo, mirando el header de una petición) puede decodificarlo y leer su contenido sin necesidad de la clave secreta. Si la contraseña viajara ahí, quedaría expuesta. El token debe contener solo información no sensible necesaria para identificar y autorizar al usuario (id, email, rol), nunca credenciales ni datos privados.

**3. ¿Qué pasa si alguien modifica una parte del token?**

Si se modifica el header o el payload, cambia el contenido sobre el que se calculó la firma original, entonces al verificar el token la firma recalculada con la clave secreta no va a coincidir con la firma que viene en el token. La librería (`jwt.verify`) detecta esa discrepancia y lanza un error (`JsonWebTokenError: invalid signature`), rechazando el token como inválido.

**4. ¿Para qué sirve la clave secreta?**

Es la clave usada para generar (firmar) y para validar la firma digital del token. Garantiza la integridad y autenticidad: permite comprobar que el token fue efectivamente emitido por el servidor (o por quien conoce esa clave) y que su contenido no fue alterado después de ser firmado. Sin la clave secreta correcta, no se puede generar una firma válida ni verificar que una firma existente sea auténtica. Por eso debe mantenerse secreta y fuera del código fuente (por ejemplo, en variables de entorno).

**5. ¿Qué significa que un token esté expirado?**

Significa que superó la fecha/hora límite de validez indicada en el claim `exp` (expiration), que se calculó al firmarlo según el `expiresIn` configurado (en este TP, 1 hora). Un token expirado sigue siendo "decodificable" (se puede leer su contenido), pero al intentar verificarlo, la librería detecta que la fecha actual es posterior a `exp` y lo rechaza (`TokenExpiredError`), obligando al usuario a autenticarse nuevamente para obtener un token nuevo.

## Capturas

### Login (POST /api/auth/login)

![login](./capturas/01-login-postman.png)

### Profile con token válido

![profile-ok](./capturas/02-profile-con-token.png)

### Profile sin token (401)

![profile-401](./capturas/03-profile-sin-token.png)

### Profile con token inválido (401)

![profile-invalido](./capturas/04-profile-token-invalido.png)
