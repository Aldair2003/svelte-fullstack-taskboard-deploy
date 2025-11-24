<script lang="ts">
  import { onMount } from 'svelte';
  import Dashboard from './views/Dashboard.svelte';
  import Login from './views/Login.svelte';
  import Register from './views/Register.svelte';
  import { currentUser, authLoading } from './stores/authStore';
  import NotificationContainer from './lib/components/NotificationContainer.svelte';
  import FilePreviewModal from './lib/components/FilePreviewModal.svelte';

  let currentPath = '/login';

  onMount(() => {
    // Leer la ruta actual
    currentPath = window.location.pathname;

    // Escuchar cambios en la ruta (cuando se hace clic en enlaces)
    const handlePopState = () => {
      currentPath = window.location.pathname;
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  });

  // Función para navegar programáticamente
  function navigate(path: string) {
    window.history.pushState({}, '', path);
    currentPath = path;
  }

  // Exponer la función de navegación globalmente para que los componentes puedan usarla
  if (typeof window !== 'undefined') {
    (window as any).navigate = navigate;
  }

  $: {
    // Si el usuario está autenticado y está en login/register, redirigir al dashboard
    if (!$authLoading && $currentUser && (currentPath === '/login' || currentPath === '/register')) {
      navigate('/');
    }
    // Si el usuario no está autenticado y está en dashboard, redirigir a login
    if (!$authLoading && !$currentUser && currentPath !== '/login' && currentPath !== '/register') {
      navigate('/login');
    }
  }
</script>

<main>
  {#if $authLoading}
    <!-- Mostrar loading mientras Firebase verifica la autenticación -->
    <div class="loading-screen">
      <div class="spinner"></div>
      <p>Cargando...</p>
  </div>
  {:else if $currentUser}
    <!-- Usuario autenticado: mostrar Dashboard -->
    <Dashboard />
  {:else if currentPath === '/register'}
    <!-- Ruta de registro -->
    <Register />
  {:else}
    <!-- Ruta de login (por defecto) -->
    <Login />
  {/if}
</main>

<!-- Notification Container Global -->
<NotificationContainer />

<!-- File Preview Modal Global -->
<FilePreviewModal />

<style>
  .loading-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background: #f3f4f6;
  }

  :global(.dark) .loading-screen {
    background: #111827;
  }

  .spinner {
    width: 48px;
    height: 48px;
    border: 4px solid rgba(162, 64, 255, 0.1);
    border-top-color: #a240ff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  .loading-screen p {
    margin-top: 16px;
    color: #6b7280;
    font-size: 16px;
    font-weight: 500;
  }

  :global(.dark) .loading-screen p {
    color: #9ca3af;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>

