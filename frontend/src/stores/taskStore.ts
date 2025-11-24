import { writable } from 'svelte/store';
import type { Task, TaskFilters } from '../models/task';

export const tasks = writable<Task[]>([]);
export const loading = writable(false);
export const filters = writable<TaskFilters>({
  search: '',
  priority: '',
});


