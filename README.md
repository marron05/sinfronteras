# Sin Fronteras Publicidad

**Publicidad sin límites.** · Taller fabricante e instalador de publicidad exterior e interior en Puerto La Cruz, Anzoátegui (Av. Municipal, junto al periódico El Tiempo).

Aplicación web desarrollada en React + TypeScript + Vite + Tailwind CSS con catálogo multi-técnica, fichas técnicas, cotizador guiado en 4 pasos con emisión de proforma consecutiva (`SF-2026-XXXX`), integración directa a WhatsApp, página de sede/taller y panel de gestión de cotizaciones.

---

## Instalación

Requisitos previos: Node.js 20+ y `npm` (o `pnpm`).

```bash
# Con npm
npm install

# O con pnpm
pnpm install
```

## Desarrollo local

```bash
# Con npm
npm run dev

# O con pnpm
pnpm dev
```

La aplicación estará disponible en `http://localhost:3000`.

## Build de producción y verificación

```bash
# Verificar tipos TypeScript
npm run lint

# Generar build optimizado en /dist
npm run build

# Previsualizar el build en local
npm run start
```

---

## Variables de entorno

Copia `.env.example` a `.env.local` para personalizar datos de contacto sin tocar el código fuente (ninguna variable es secreta; todas usan el prefijo `VITE_` requerido por Vite):

```env
VITE_WHATSAPP_NUMBER="584248009860"
VITE_WHATSAPP_DISPLAY="0424-800.98.60"
VITE_INSTAGRAM_HANDLE="@sinfronteraspublicidad"
VITE_INSTAGRAM_URL="https://www.instagram.com/sinfronteraspublicidad/"
VITE_FOLIO_PREFIX="SF-2026-"
VITE_COMPANY_RIF="J-XXXXXXXX-X (Por confirmar)"
```

Si alguna variable no se define, la aplicación utiliza automáticamente los valores por defecto de configuración.

---

## Despliegue en Vercel

El proyecto incluye `vercel.json` configurado para Vite (`npm run build` → directorio de salida `dist`).

1. Sube el repositorio a GitHub.
2. Importa el repositorio en [Vercel](https://vercel.com/new).
3. Vercel detectará **Framework Preset: Vite** automáticamente.
4. Opcionalmente agrega las variables `VITE_*` en **Project Settings → Environment Variables**.
5. Haz clic en **Deploy**.

### Nota sobre persistencia de cotizaciones

En esta versión prototipo, las proformas (`SF-2026-XXXX`), estados (`Nueva`, `En Revisión`, `En Producción`, `Entregada`) y notas internas del Panel de Gestión se persisten localmente en `localStorage` del navegador (con exportación a CSV disponible en todo momento).

Para sincronización multi-dispositivo o acceso compartido del equipo de taller en producción en Vercel, se recomienda conectar una base de datos persistente (por ejemplo, **Firebase Firestore**, **Supabase/Postgres** o **Vercel Postgres / Neon**) mediante API routes o SDK cliente.
