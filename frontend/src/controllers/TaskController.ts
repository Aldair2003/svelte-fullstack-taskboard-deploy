import { tasks, loading, filters } from '../stores/taskStore';
import type { TaskPayload, TaskFilters } from '../models/task';
import { TaskService } from '../services/taskService';

export const TaskController = {
  async load(initialFilters?: TaskFilters) {
    loading.set(true);
    try {
      const currentFilters = initialFilters ?? getStore(filters);
      const data = await TaskService.list(currentFilters);
      tasks.set(data);
    } finally {
      loading.set(false);
    }
  },

  async create(payload: TaskPayload, file?: File) {
    loading.set(true);
    try {
      const created = await TaskService.create(payload, file);
      tasks.update((current) => [created, ...current]);
      return created;
    } catch (error) {
      console.error('[TaskController] Error al crear tarea:', error);
      throw error;
    } finally {
      loading.set(false);
    }
  },

  async toggleCompletion(id: string, completed: boolean) {
    loading.set(true);
    try {
      const updated = await TaskService.update(id, { completed });
      tasks.update((current) => current.map((task) => (task.id === id ? updated : task)));
    } finally {
      loading.set(false);
    }
  },

  async update(id: string, payload: Partial<TaskPayload>, file?: File | null) {
    loading.set(true);
    try {
      const updated = await TaskService.update(id, payload, file);
      tasks.update((current) => current.map((task) => (task.id === id ? updated : task)));
    } finally {
      loading.set(false);
    }
  },

  async remove(id: string) {
    loading.set(true);
    try {
      await TaskService.remove(id);
      tasks.update((current) => current.filter((task) => task.id !== id));
    } finally {
      loading.set(false);
    }
  },
};

function getStore<T>(store: { subscribe: (run: (value: T) => void) => () => void }): T {
  let value: T;
  store.subscribe((v) => (value = v))();
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return value!;
}


