# ⭐ Wishlist

Web app pensada para compartir con tus amigos tu lista de deseos de regalos.

Cada regalo tiene foto, precio, el motivo por el que lo quieres y dónde comprarlo, agrupado en secciones (proyectos, clase, casa…). Tus amigos solo necesitan el enlace: eligen un regalo, pulsan **"Lo regalo yo"** y así nadie compra lo mismo dos veces.

## ✨ Funciones

- **Sin registro** para los invitados: solo un enlace.
- **"Lo regalo yo"**: reserva un regalo para que nadie lo repita, con opción de ocultar el nombre y mantener la sorpresa.
- **Panel `/admin`** protegido con contraseña, con estética tipo Notion:
  - Editar portada, secciones y regalos.
  - Subir fotos (se reducen automáticamente en el navegador).
  - Vista **"Todos los regalos"** con desplegable para cambiar la categoría.
  - Guardar con el icono 💾 o con **Ctrl/Cmd + S**.
  - Quitar la marca de "regalado".
- **Mobile-first**: galería en 2 columnas y detalle en hoja inferior; en portátil, galería ancha y ventana centrada.
- **Accesible** (WCAG AA): navegación por teclado, enlace para saltar al contenido, textos alternativos y contraste.

## 🛠️ Stack

- React 18 + TypeScript + Vite
- Funciones serverless de Vercel (`api/`)
- Vercel Blob para guardar datos, reservas y fotos

## 📁 Estructura

```
wishlist/
├── api/                    # Servidor (Vercel Functions)
│   ├── wishlist.ts         # GET lista + reservas · PUT guardar (admin)
│   ├── gift.ts             # POST reservar · DELETE quitar reserva (admin)
│   ├── upload.ts           # POST subir foto (admin)
│   └── login.ts            # POST comprobar contraseña
├── src/
│   ├── pages/
│   │   ├── DesktopView.tsx # Página pública (galería + detalle)
│   │   └── AdminPage.tsx   # Panel de administración
│   ├── components/         # ProductDetail, Photo, Link, AutoTextarea…
│   ├── types.ts            # Tipos de datos
│   ├── wishlist.json       # Datos de ejemplo (fallback)
│   └── styles.css
└── vercel.json             # Rewrites para la SPA
```

## 📦 Formato de los datos

```ts
type Product = {
  id: string
  name: string
  reason: string      // por qué lo quieres
  price: number
  image: string
  imageAlt: string
  url: string         // dónde comprarlo
  priority?: boolean  // ★ Me hace mucha ilusión
}

type Category = { id: string; name: string; color: 'rosa' | 'amarillo' | 'verde' | 'azul'; description: string; products: Product[] }

type Wishlist = { subtitle: string; title: string; intro: string; categories: Category[] }
```

Los datos reales se editan desde `/admin` y se guardan en Vercel Blob, sin tocar el código.

## 🚀 Puesta en marcha

```bash
npm install
npm run dev      # desarrollo (sin API: usa src/wishlist.json)
npm run build    # compilación de producción
```

Para probar también la API en local: `npx vercel dev`.

### Despliegue en Vercel

1. Importa el repo en Vercel (framework **Vite**; si la app está en una subcarpeta, indícala como *Root Directory*).
2. Crea un **Blob store** y conéctalo al proyecto (añade `BLOB_READ_WRITE_TOKEN`).
3. Añade la variable de entorno **`ADMIN_PASSWORD`** con tu contraseña.
4. Despliega. El panel estará en `/admin`.

## 🔒 Seguridad

- La contraseña nunca está en el código: vive en la variable `ADMIN_PASSWORD`.
- Los invitados no ven quién ha reservado cada regalo; solo que está reservado.
- Las escrituras en Blob son inmutables para evitar perder reservas simultáneas.
