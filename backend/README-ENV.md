# Configuración del Backend - Variables de Entorno

Crea un archivo `.env` en la carpeta `backend/` con el siguiente contenido:

## Firebase Admin SDK

Para obtener las credenciales del Service Account:
1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: `app-sveltebackend`
3. Ve a **Configuración del proyecto** (ícono de engranaje) → **Cuentas de servicio**
4. Haz clic en **Generar nueva clave privada**
5. Se descargará un archivo JSON con las credenciales
6. Copia TODO el contenido del JSON y pégalo en `FIREBASE_SERVICE_ACCOUNT_KEY` (como una cadena JSON)

## Cloudinary

Las credenciales de Cloudinary que proporcionaste anteriormente:
- API Key: `814387926114569`
- API Secret: `3nscUMjCw0daOmDbHn2C9ek8FpQ`

Necesitas también el **Cloud Name** de tu cuenta de Cloudinary (lo encuentras en el Dashboard de Cloudinary).

## Ejemplo de archivo .env

```env
# Firebase Admin SDK - Service Account Key (JSON completo como cadena)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"app-sveltebackend","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"firebase-adminsdk-xxxxx@app-sveltebackend.iam.gserviceaccount.com","client_id":"...","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"..."}

# Backend Configuration
PORT=4000
FRONTEND_URL=http://localhost:5173

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=tu_cloud_name_aqui
CLOUDINARY_API_KEY=814387926114569
CLOUDINARY_API_SECRET=3nscUMjCw0daOmDbHn2C9ek8FpQ
```

## Notas importantes:

1. **FIREBASE_SERVICE_ACCOUNT_KEY**: Debe ser el JSON completo en una sola línea, sin saltos de línea
2. **CLOUDINARY_CLOUD_NAME**: Reemplaza `tu_cloud_name_aqui` con tu Cloud Name real de Cloudinary
3. No subas el archivo `.env` a Git (debe estar en `.gitignore`)

