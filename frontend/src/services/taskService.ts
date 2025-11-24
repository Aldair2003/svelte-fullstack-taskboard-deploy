import type { Task, TaskFilters, TaskPayload } from '../models/task';
import { auth } from '../lib/firebase';

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:4000';

async function authorizedFetch(path: string, options: RequestInit = {}) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Usuario no autenticado');
  }

  const token = await user.getIdToken();
  if (!token) {
    throw new Error('No se pudo obtener el token de autenticación');
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  // Agregar otros headers si existen
  if (options.headers) {
    Object.entries(options.headers).forEach(([key, value]) => {
      headers[key] = value as string;
    });
  }

  // No agregar Content-Type si es FormData (el navegador lo hace automáticamente)
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
}

export const TaskService = {
  async list(filters: TaskFilters): Promise<Task[]> {
    const params = new URLSearchParams(
      Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
        if (value) acc[key] = value;
        return acc;
      }, {})
    );

    const response = await authorizedFetch(`/tasks?${params.toString()}`);
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'No se pudieron obtener las tareas';
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      throw new Error(`${errorMessage} (${response.status})`);
    }
    return response.json();
  },

  async create(data: TaskPayload, file?: File): Promise<Task> {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(data));
    if (file) formData.append('file', file);

    const response = await authorizedFetch('/tasks', {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'No se pudo crear la tarea';
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorJson.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      throw new Error(errorMessage);
    }
    return response.json();
  },

  async update(id: string, data: Partial<TaskPayload>, file?: File | null): Promise<Task> {
    const formData = new FormData();
    // Si file es null, significa que se quiere eliminar el archivo explícitamente
    const payload = file === null ? { ...data, removeAttachment: true } : data;
    formData.append('payload', JSON.stringify(payload));
    if (file) formData.append('file', file);

    const response = await authorizedFetch(`/tasks/${id}`, {
      method: 'PUT',
      body: formData,
    });
    if (!response.ok) throw new Error('No se pudo actualizar la tarea');
    return response.json();
  },

  async remove(id: string): Promise<void> {
    const response = await authorizedFetch(`/tasks/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('No se pudo eliminar la tarea');
  },
};


