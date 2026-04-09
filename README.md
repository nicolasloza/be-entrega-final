# Entrega Final

Proyecto backend con Express + MongoDB + Handlebars para gestionar productos y carritos.

## Requisitos

- Node.js 18+
- MongoDB en local o remoto

## Instalacion

1. Instalar dependencias:
   - `npm install`
2. Crear archivo `.env` basandote en `.env.example`.
3. Iniciar servidor:
   - desarrollo: `npm run dev`
   - produccion: `npm start`

## Variables de entorno

- `PORT`: puerto HTTP del servidor (default `8080`)
- `MONGO_URI`: URL de conexion a MongoDB

Ejemplo:

```env
PORT=8080
MONGO_URI=mongodb://localhost:27017/entrega_final
```

## Endpoints API

### Productos

- `GET /api/products`
  - Query params:
    - `limit` (opcional, default `10`)
    - `page` (opcional, default `1`)
    - `sort` (opcional: `asc` | `desc`, por precio)
    - `query` (opcional: categoria o disponibilidad `available`/`unavailable` o `true`/`false` para status)
  - Respuesta:
    - `status`
    - `payload`
    - `totalPages`
    - `prevPage`
    - `nextPage`
    - `page`
    - `hasPrevPage`
    - `hasNextPage`
    - `prevLink`
    - `nextLink`

- `GET /api/products/:pid`
- `POST /api/products`
- `PUT /api/products/:pid`
- `DELETE /api/products/:pid`

### Carritos

- `POST /api/carts`
- `GET /api/carts/:cid` (usa `populate('products.product')`)
- `POST /api/carts/:cid/products/:pid` (agrega producto al carrito)
- `DELETE /api/carts/:cid/products/:pid` (elimina producto del carrito)
- `PUT /api/carts/:cid` (reemplaza todos los productos del carrito)
- `PUT /api/carts/:cid/products/:pid` (actualiza solo quantity)
- `DELETE /api/carts/:cid` (vaciar carrito)

## Vistas

- `GET /products`: listado de productos con paginacion y filtros.
- `GET /products/:pid`: detalle de producto + boton de agregar al carrito.
- `GET /carts/:cid`: vista del carrito especifico.

## Ejemplos rapidos

### Crear producto

```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "title":"Teclado",
    "description":"Mecanico",
    "code":"TEC-001",
    "price":1200,
    "status":true,
    "stock":20,
    "category":"perifericos",
    "thumbnails":[]
  }'
```

### Listado paginado ordenado

```bash
curl "http://localhost:8080/api/products?limit=5&page=1&sort=asc&query=perifericos"
```

### Crear carrito y agregar producto

```bash
curl -X POST http://localhost:8080/api/carts
curl -X POST http://localhost:8080/api/carts/:cid/products/:pid \
  -H "Content-Type: application/json" \
  -d '{"quantity":2}'
```

## Checklist de entrega

- [ ] Persistencia Mongo funcionando
- [ ] GET `/api/products` con `limit/page/sort/query`
- [ ] Formato de respuesta paginada segun consigna
- [ ] Filtro por categoria/disponibilidad
- [ ] Endpoints nuevos de carrito implementados
- [ ] Populate en `GET /api/carts/:cid`
- [ ] Vistas `/products`, `/products/:pid`, `/carts/:cid`
- [ ] `node_modules` excluido del repositorio

## Guion sugerido para video

1. Mostrar estructura del proyecto.
2. Mostrar variables `.env` y arranque (`npm run dev`).
3. Probar `GET /api/products` con filtros/paginacion/sort.
4. Probar endpoints de carrito (agregar, actualizar cantidad, borrar item, vaciar).
5. Mostrar vista `/products`, detalle `/products/:pid` y carrito `/carts/:cid`.
