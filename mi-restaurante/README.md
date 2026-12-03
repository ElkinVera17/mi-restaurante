# Brisa & Trópico

Proyecto con backend en Node.js (Express) y dos versiones del frontend:

- `frontend/` — versión original en Vanilla JS + Bootstrap (la sirve el backend).
- `frontend-react/` — migración a React + TypeScript + React Router (módulo Cliente).

## Backend

    cd backend
    npm install
    npm start

Corre en http://localhost:3000

## Frontend React (desarrollo)

En otra terminal:

    cd frontend-react
    npm install
    npm run dev

Abre http://localhost:5173. Vite redirige las peticiones `/api` al backend en el puerto 3000
(ver `vite.config.ts`), por lo que no hace falta configurar CORS.

Para apuntar a otro backend, copia `.env.example` a `.env` y define `VITE_API_URL`.

## Rutas del frontend React

| Ruta                | Vista                         |
|---------------------|-------------------------------|
| `/`                 | Redirige a `/cliente`         |
| `/cliente`          | Menú                          |
| `/cliente/carrito`  | Revisión y confirmación       |
| `/mesero`           | Placeholder                   |
| `/cocina`           | Placeholder                   |
| `/gerente`          | Placeholder                   |
