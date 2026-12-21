# UNOYUNO — Mates & accesorios · E-commerce

Tienda de mates con React (Vite) en el frontend y una API serverless en Node.js.
Todo se despliega en **Vercel** contra una base de datos **Postgres** (Neon o Supabase).

La lógica es exactamente la del proyecto Zafiros (catálogo, categorías, materiales, carrito,
checkout por WhatsApp, panel de administración, stock, login con JWT, subida de fotos a
Cloudinary y deep links de producto). Lo que cambió es la vista y la identidad: marca
**unoyuno**, paleta verde bosque / terracota / crema, tipografía Fraunces, textos, íconos,
categorías, materiales y datos de ejemplo de un negocio de mates.

## Estructura

```
frontend/
  api/                 -> funciones serverless (Vercel los despliega como /api/*)
    _lib/              -> db (pool de Postgres), jwt, helpers HTTP/CORS
    auth.js            -> POST   login del admin
    categories.js      -> GET/POST/PUT/DELETE  categorías
    materials.js       -> GET/POST/PUT/DELETE  materiales
    products.js        -> GET/POST/PUT/DELETE/PATCH  productos
    config.js          -> GET/PUT  número de WhatsApp
    db/schema.sql      -> estructura de tablas + categorías y materiales base
    db/seed.sql        -> datos de ejemplo (7 productos, admin inicial, etc.)
  scripts/
    generate-art.mjs   -> genera las ilustraciones SVG de marca y productos
    test-api.mjs       -> 27 pruebas contra la API
  public/productos/    -> ilustraciones SVG de los productos de ejemplo
  src/                 -> aplicación React
```

## 1. Base de datos

Creá una base en [Neon](https://neon.tech) o [Supabase](https://supabase.com) (ambos
tienen plan gratuito) y ejecutá en el editor SQL, en este orden:

1. `frontend/api/db/schema.sql` — crea las tablas y carga las categorías base (Mates y Yerbas) y los materiales
2. `frontend/api/db/seed.sql` — carga los 7 productos de ejemplo (mates y yerbas) y el admin inicial

Copiá la **connection string** que te dan. La vas a necesitar como `DATABASE_URL`.

### Acceso al panel

| Usuario | Contraseña |
|---|---|
| `admin` | `unoyuno2026` |

Para cambiar la contraseña, generá un hash bcrypt desde `frontend/` y actualizalo en la base:

```bash
node -e "console.log(require('bcryptjs').hashSync('TU-NUEVA-CLAVE', 10))"
```

```sql
UPDATE admins SET password_hash = '<hash generado>' WHERE username = 'admin';
```

## 2. Deploy en Vercel

1. Importá el repositorio en Vercel
2. **Root Directory = `frontend`** ← obligatorio
3. Framework: se detecta solo como Vite
4. Cargá las variables de entorno (Settings → Environment Variables):

| Variable | Dónde | Valor |
|---|---|---|
| `DATABASE_URL` | Solo servidor | la connection string de Neon/Supabase |
| `JWT_SECRET` | Solo servidor | una frase larga y secreta que inventes |
| `VITE_CLOUDINARY_CLOUD_NAME` | Frontend y servidor | tu cloud name de Cloudinary |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Frontend y servidor | tu upload preset sin firma |
| `VITE_API_URL` | Frontend | **vacío** — la API está en el mismo dominio |

`VITE_API_URL` se deja vacío a propósito: como la API y la tienda se sirven desde el
mismo dominio de Vercel, las rutas `/api/*` son relativas y no hay CORS que negociar.

Cloudinary se usa para subir las fotos reales de producto desde el panel de admin.
Creá tu propia cuenta (el cloud name y el preset de Zafiros no se reutilizan).

## Desarrollo local

```bash
cd frontend
npm install
npm run dev          # vercel dev: sirve la app y las funciones a la vez
```

Requiere `DATABASE_URL` y `JWT_SECRET` en un `.env` local (ver `.env.example`).
Para probar la API sin levantar Vercel:

```bash
node scripts/test-api.mjs
```

Las ilustraciones SVG se pueden regenerar con:

```bash
node scripts/generate-art.mjs
```

## Qué hay que personalizar

- **WhatsApp de la tienda**: se configura desde el panel de admin (Configuración) y es
  el número que recibe los pedidos del carrito.
- **Instagram**: la cuenta es `@unoyuno.mates` (https://www.instagram.com/unoyuno.mates/),
  enlazada desde el footer, la sección de novedades y el modal de contacto. El usuario está
  en `frontend/src/components/ContactModal.jsx` y en los enlaces de `frontend/src/App.jsx`
  y `frontend/src/pages/StorePage.jsx`.
- **WhatsApp del modal de contacto**: constante `CONTACTS` al inicio de
  `frontend/src/components/ContactModal.jsx` (hoy: Alejo 264 472-3928 y Micaela 264 481-0270).
- **WhatsApp para recibir pedidos del carrito**: se configura desde el panel de admin
  (Configuración) con el formato `5492644723928`.
- **Categorías**: la tienda arranca solo con Mates y Yerbas; las demás se crean desde
  el panel (Categorías → + Nueva) y aparecen automáticamente en la tienda.
- **Fotos de producto**: las ilustraciones SVG de `frontend/public/productos/` son
  placeholders de ejemplo. Cuando cargues un producto con foto desde el panel (se sube a
  Cloudinary), esa URL reemplaza a la ilustración. También podés editar un producto
  existente y subirle una foto.
- **Datos de ejemplo**: si querés arrancar con la tienda vacía, borrá los productos desde
  el panel (Productos → Eliminar); categorías y materiales se administran ahí mismo.

## Flujo de uso

1. El cliente navega el catálogo por categoría y material.
2. Entra como admin y configura su número de WhatsApp.
3. Carga categorías, materiales y productos; las fotos se suben directo a Cloudinary
   desde el navegador y solo se guarda la URL en la base.
4. El cliente arma el carrito y manda el pedido por WhatsApp.
5. El admin descuenta el stock manualmente al confirmar el pago.
6. Un producto con stock 0 desaparece del catálogo público, pero sigue visible en el panel.

## Notas de seguridad

- `DATABASE_URL` y `JWT_SECRET` solo viven en el panel de Vercel. Nunca en git.
- El token de sesión es un JWT HS256 que expira a las 8 horas.
- Las contraseñas se guardan como hash bcrypt.
- Para producción conviene restringir el CORS a tu dominio en vez de `*`.
