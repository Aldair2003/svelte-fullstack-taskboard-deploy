<script lang="ts">
  import type { TaskFilters } from '../models/task';
  import { TaskController } from '../controllers/TaskController';
  import { filters } from '../stores/taskStore';

  let search = '';
  let priority = '';
  let from = '';
  let to = '';

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const appliedFilters: TaskFilters = { search, priority: priority as TaskFilters['priority'], from, to };
    filters.set(appliedFilters);
    TaskController.load(appliedFilters);
  };
</script>

<form class="filters" on:submit={submit}>
  <input
    placeholder="Buscar..."
    bind:value={search}
  />

  <select bind:value={priority}>
    <option value="">Prioridad</option>
    <option value="LOW">Baja</option>
    <option value="MEDIUM">Media</option>
    <option value="HIGH">Alta</option>
  </select>

  <input type="date" bind:value={from} />
  <input type="date" bind:value={to} />

  <button type="submit">Filtrar</button>
</form>

<style>
  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  input,
  select,
  button {
    padding: 0.5rem;
    border-radius: 0.5rem;
    border: 1px solid var(--border);
    font: inherit;
  }

  button {
    background: #111827;
    color: white;
    border: none;
  }
</style>


