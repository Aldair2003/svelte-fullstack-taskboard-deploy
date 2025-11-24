import { writable } from 'svelte/store';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';

export const currentUser = writable<User | null>(null);
export const authLoading = writable<boolean>(true);

// Esperar a que Firebase verifique el estado de autenticación
onAuthStateChanged(auth, (user) => {
  currentUser.set(user);
  authLoading.set(false); // Firebase terminó de verificar
});


