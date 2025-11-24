/**
 * Traduce los códigos de error de Firebase Auth a mensajes amigables en español
 */
export function getFirebaseErrorMessage(error: unknown): string | null {
  // Si no es un error de Firebase, retornar null para usar el mensaje por defecto
  if (!error || typeof error !== 'object') {
    return null;
  }

  // Firebase Auth errors tienen una propiedad 'code'
  const firebaseError = error as { code?: string; message?: string };
  
  if (!firebaseError.code) {
    return null;
  }

  // Mapeo de códigos de error a mensajes en español
  const errorMessages: Record<string, string> = {
    // Errores de autenticación
    'auth/user-not-found': 'No existe una cuenta con este correo electrónico.',
    'auth/wrong-password': 'La contraseña es incorrecta.',
    'auth/invalid-email': 'El correo electrónico no es válido.',
    'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
    'auth/email-already-in-use': 'Este correo electrónico ya está registrado.',
    'auth/weak-password': 'La contraseña es muy débil. Debe tener al menos 6 caracteres.',
    'auth/invalid-credential': 'Las credenciales son incorrectas.',
    'auth/operation-not-allowed': 'Esta operación no está permitida.',
    'auth/too-many-requests': 'Demasiados intentos fallidos. Por favor, intenta más tarde.',
    'auth/network-request-failed': 'Error de conexión. Verifica tu internet.',
    
    // Errores de popup (no mostrar error si el usuario cerró el popup intencionalmente)
    'auth/popup-closed-by-user': '', // Retornar string vacío para no mostrar error
    'auth/popup-blocked': 'El navegador bloqueó la ventana emergente. Permite ventanas emergentes para este sitio.',
    'auth/cancelled-popup-request': 'Se canceló la solicitud de autenticación.',
  };

  const message = errorMessages[firebaseError.code];
  
  // Si el error es 'popup-closed-by-user', retornar null para no mostrar ningún error
  if (firebaseError.code === 'auth/popup-closed-by-user') {
    return null; // No mostrar error, fue una acción intencional del usuario
  }

  // Si encontramos un mensaje traducido, retornarlo
  if (message !== undefined) {
    return message;
  }

  // Si no encontramos traducción, retornar null para usar el mensaje por defecto
  return null;
}

