# Informe de Actividad – Luis Aldair Toala

Hola, soy **Luis Aldair Toala**, estudiante de **8vo semestre de Ingeniería de Software en la PUCEM**. Este README está escrito en primera persona porque quiero dejar plasmada la dedicación y el orgullo con el que construí este ejercicio práctico en 2025: una aplicación completa de gestión de tareas con Svelte, backend propio y base de datos en la nube.

---

## 1. Propósito del proyecto

Demostrar que puedo diseñar y desarrollar, de principio a fin, un ecosistema moderno que cubra:
- CRUD completo de tareas.
- Manejo de adjuntos con previsualización.
- Recordatorios visuales (prioridades, vencidas, vence hoy).
- Buscador y filtros de prioridad/fechas.
- Backend robusto, autenticado y desplegable.

Cada decisión técnica refleja lo que aprendo en la carrera y mi compromiso por entregar soluciones reales y mantenibles.

---

## 2. Visión general de la arquitectura

| Capa | Tecnología | Descripción |
| --- | --- | --- |
| Frontend | **Svelte + TypeScript + Vite** | UI reactiva, modo oscuro persistente, formularios avanzados, modal global de archivos y notificaciones animadas. |
| Backend | **Node.js + Express + TypeScript** | Endpoints REST, middleware de autenticación, servicios de dominio, integración con Cloudinary y Firestore. |
| Base de datos | **Firebase Firestore** | Colección `tasks` con campos para descripción, fechas ISO, prioridades, estado, usuario y metadata del adjunto. |
| Autenticación | **Firebase Auth** | Cada petición lleva un token válido; el backend filtra tareas por `userId`. |
| Almacenamiento de archivos | **Cloudinary** | Subida, thumbnails, previews y eliminación segura de adjuntos. |

No publico archivos `.env` ni secretos sensibles; todo se mantiene fuera del repositorio.

---

## 3. Qué logré en el Frontend

- **Dashboard elegante:** Tarjetas con colores, badges y animaciones para prioridades Alta (rojo), Media (naranja) y Baja (verde). Las tareas que vencen hoy tienen borde dinámico con pulso.
- **Formulario de tareas:** Carga de archivos con compresión inteligente, selección de fecha con datepicker personalizado, y estados claros al eliminar o reemplazar adjuntos.
- **Modal de previsualización global:** PDFs renderizados con canvas, imágenes nativas, y conversión directa de Word/Excel usando `mammoth` y `xlsx`, todo en pantalla completa.
- **Buscador + filtros modernizados:** Inputs custom para texto, prioridad y fecha (Hoy, Atrasadas, Próximas). Efectos de focus, sombras y feedback inmediato.
- **Notificaciones animadas:** Sistema centralizado con transiciones de entrada/salida, colores temáticos y botón de cierre accesible.
- **Modo oscuro persistente:** Script inline que aplica el tema antes del render para evitar flash, sincronizado con `localStorage` y un toggle liviano.

Cada componente lo diseñé pensando en UX, accesibilidad y consistencia visual.

---

## 4. Qué logré en el Backend

- **Endpoints REST completos:**
  - `GET /tasks` con filtros de búsqueda, prioridad y rango de fechas.
  - `POST /tasks` con Multer en memoria para subir archivos sin tocar disco.
  - `PUT /tasks/:id` para actualizar datos y reemplazar/eliminar adjuntos.
  - `DELETE /tasks/:id` que limpia también el archivo asociado en Cloudinary.
- **Servicios desacoplados:** `TaskService` maneja lógica de negocio (validaciones, Cloudinary, serialización) y `TaskModel` habla con Firestore.
- **Autenticación obligatoria:** Middleware que valida el token de Firebase y propaga `req.userId`, garantizando que cada usuario solo ve lo suyo.
- **Tipos fuertes:** Todo está escrito en TypeScript tanto en el servidor como en el cliente, lo que reduce errores y mejora el mantenimiento.

---

## 5. Base de datos y reglas

- **Colección `tasks`:**  
  `description`, `createdAt`, `deadline`, `priority`, `completed`, `userId` y `attachment` (con `publicId`, `fileUrl`, `previewUrl`, `mimeType`, `size`, `resourceType`, `originalName`).
- **Reglas e índices:**  
  Repositorio `firestore/` contiene `firestore.rules` y `firestore.indexes.json` listos para desplegar con Firebase CLI. Aseguran lectura/escritura solo para el propietario.
- **Serialización consistente:**  
  El backend convierte `Timestamp` a ISO string (`createdAt`, `deadline`) para que el frontend no tenga que preocuparse de formatos.

---

## 6. Flujo funcional que muestro con orgullo

1. Inicio sesión mediante Firebase (sin esto no se carga nada).  
2. El dashboard trae mis tareas y las ordena visualmente.  
3. Creo una tarea con descripción extensa, prioridad y deadline.  
4. Si adjunto un archivo pesado, se comprime y luego se sube a Cloudinary con metadata.  
5. La tarjeta queda con indicadores visuales según prioridad/vencimiento.  
6. Puedo buscar por texto, filtrar por prioridad y seleccionar rangos temporales para planificar.  
7. Cada acción (crear, editar, completar, eliminar) lanza una notificación animada y accesible.  

Este flujo está listo para grabar el video demostrativo final.

---

## 7. Scripts y ejecución

### Frontend (`frontend/`)
```bash
npm install
npm run dev      # Desarrollo con Vite
npm run build    # Build de producción
npm run preview  # Servir el build localmente
npm run check    # svelte-check + tsc
```

### Backend (`backend/`)
```bash
npm install
npm run dev      # nodemon + ts-node
npm run build    # tsc → dist/
npm start        # node dist/server.js
npm run lint     # tsc --noEmit
```

> Ambos entornos dependen de variables privadas (Firebase, Cloudinary, CORS, etc.). No se comparten en este documento.

---

## 8. Despliegue en producción

La aplicación está completamente desplegada y funcionando en producción:

- **Frontend:** [https://taskpucem.vercel.app/](https://taskpucem.vercel.app/) (Vercel)  
  - Configurado con `vercel.json` para manejar el routing de SPA (Single Page Application), evitando errores 404 al recargar rutas.
  - Variables de entorno: `VITE_API_BASE` apuntando al backend en Railway.
- **Backend:** `https://svelte-fullstack-taskboard-deploy-production.up.railway.app` (Railway)  
  - Node.js + Express con build TypeScript.
  - Variables de entorno: Firebase Admin SDK, Cloudinary, CORS configurado para el dominio de Vercel.
- **Firebase:** Firestore, Auth y reglas desplegadas y funcionando.  
- **CDN de archivos:** Cloudinary integrado y operativo en producción.

---

## 9. Acceso a la aplicación

La aplicación está disponible en producción:

🔗 **URL de producción:** [https://taskpucem.vercel.app/](https://taskpucem.vercel.app/)

Puedes registrarte con tu correo electrónico y comenzar a gestionar tus tareas inmediatamente. Todas las funcionalidades están operativas: autenticación, CRUD de tareas, adjuntos con previsualización, filtros, búsqueda y modo oscuro.

---

## 10. Próximos pasos

- **Video demostrativo:** Mostraré autenticación, creación, filtros, previews y eliminaciones en un recorrido completo.
- **Monitoreo adicional:** Analizaré logs del backend y métricas de uso para validar rendimiento post-despliegue.

---

## 11. Conclusión personal

Este proyecto es la suma de todo lo aprendido en la PUCEM hasta 8vo semestre. Cada commit refleja horas de diseño, pruebas y pulido para entregar un resultado profesional. Me enorgullece decir que:

- Cumple con todos los requisitos del ejercicio y los lleva más allá (modo oscuro, animaciones, previews avanzadas, compresión inteligente).
- La arquitectura está lista para crecer y escalar.
- El código está escrito con cariño, cuidado y responsabilidad.

Gracias por leer. Aquí queda evidencia tangible de mi pasión por el desarrollo de software.  

**— Luis Aldair Toala, 2025**
