# Frontend - Catálogo de Películas

## Instrucciones de Uso

### 1. Verificar que el Backend esté corriendo
Asegúrate de que tu servidor backend esté corriendo en `http://localhost:3000`

### 2. Iniciar el Frontend
```bash
cd front
yarn dev
```

El frontend se abrirá en `http://localhost:5173` (o el puerto que muestre la consola)

### 3. Verificar la Conexión

#### Probar la carga de películas:
1. Abre la consola del navegador (F12)
2. Ve a la página principal
3. Deberías ver en la consola: "Películas recibidas: [...]"
4. Si hay un error, verás: "Error completo: ..."

#### Probar el Login:
1. Ve a `/login`
2. Ingresa email y contraseña
3. Si hay errores, revisa la consola del navegador

### 4. Endpoints que el Frontend espera del Backend

```
POST /api/auth/login
Body: { email, password }
Response: { access_token, user: { id, email, fullName } }

POST /api/auth/register
Body: { email, password, fullName }
Response: { access_token, user: { id, email, fullName } }

GET /api/auth/me
Headers: { Authorization: "Bearer TOKEN" }
Response: { id, email, fullName }

GET /api/movies/top
Response: Array de películas

GET /api/movies/:id
Response: Objeto película

GET /api/reviews/movie/:movieId
Response: Array de reviews

POST /api/reviews
Headers: { Authorization: "Bearer TOKEN" }
Body: { movieId, rating, comment }
Response: Review creada

DELETE /api/reviews/:id
Headers: { Authorization: "Bearer TOKEN" }
Response: Success message
```

### 5. Solución de Problemas

**Error CORS:**
- Verifica que el backend tenga CORS habilitado
- El frontend usa proxy de Vite para evitar CORS en desarrollo

**No carga películas:**
- Abre la consola del navegador y busca "Error completo:"
- Verifica que `http://localhost:3000/api/movies/top` responda correctamente

**No inicia sesión:**
- Verifica que `http://localhost:3000/api/auth/login` funcione
- Revisa la estructura de respuesta del backend
