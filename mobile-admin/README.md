# Club del Antojo — Admin (app)

App aparte (no es parte del sitio web) solo para administrar pedidos desde
el celular: ver la lista, ver el detalle, cambiar el estado, escribirle al
cliente por WhatsApp, y recibir un aviso push cuando entra un pedido nuevo.

Habla con la misma tienda de siempre por API (`/api/admin/mobile/*`), no
tiene base de datos propia.

## Primer uso (hoy)

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Configurar la URL de la tienda: copiar `.env.example` a `.env` y poner
   la URL donde está publicada (la de Vercel), sin barra al final:

   ```
   EXPO_PUBLIC_API_URL=https://club-del-antojo.vercel.app
   ```

3. Arrancar:

   ```bash
   npx expo start
   ```

4. Instalar **Expo Go** en el celular (Play Store / App Store) y escanear
   el código QR que aparece en la terminal. Entrar con la misma contraseña
   del panel admin web (la de dueño/a o la de encargado/a).

Con esto ya funciona: ver pedidos, ver el detalle, cambiar el estado,
escribirle al cliente por WhatsApp.

## Notificación push — importante si el celular es Android

Expo Go **no puede recibir notificaciones push reales en Android** desde
hace un par de versiones de Expo (sigue funcionando bien en iPhone). Para
tener el aviso push de "pedido nuevo" en Android hace falta instalar una
versión propia de la app (no por Play Store, un archivo .apk que se manda
directo al celular) — es gratis y no pasa por ninguna revisión de tienda:

```bash
npx eas-cli@latest login          # cuenta de Expo gratis, si no tenés una
npx eas-cli@latest init           # una sola vez, crea el proyecto en Expo
npx eas-cli@latest build --profile development --platform android
```

Al terminar (puede tardar unos minutos, se hace en la nube), te da un link
para bajar el .apk directo al celular. Una vez instalado esa, se sigue
usando exactamente igual que con Expo Go (`npx expo start` y conecta
solo) — ésta sí recibe el push de verdad.

## Estructura

- `src/app/` — pantallas (login, lista de pedidos, detalle), con
  Expo Router (cada archivo es una pantalla).
- `src/lib/api.ts` — llamadas a la API de la tienda.
- `src/lib/auth.tsx` — sesión (token guardado con SecureStore).
- `src/lib/notifications.ts` — registro del push.
- `src/lib/orderStatus.ts`, `src/lib/whatsapp.ts` — mismas reglas que usa
  el sitio principal (duplicadas acá a propósito: esta app no tiene
  acceso al código del sitio).

## Comandos útiles

```bash
npm run typecheck   # chequeo de tipos
npm run lint        # eslint
```
