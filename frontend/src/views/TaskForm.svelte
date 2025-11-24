<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import type { Priority } from '../models/task';

  const dispatch = createEventDispatcher();

  let description = '';
  let deadline = '';
  let priority: Priority = 'MEDIUM';
  let file: File | null = null;

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    dispatch('submit', { description, deadline, priority, file });
    description = '';
    deadline = '';
    priority = 'MEDIUM';
    file = null;
    (event.target as HTMLFormElement).reset();
  };

  const handleFile = (event: Event) => {
    const target = event.target as HTMLInputElement;
    file = target.files?.[0] ?? null;
  };
</script>

<form class="task-form" on:submit={submit}>
  <label>
    Descripción
    <textarea bind:value={description} required rows={3}></textarea>
  </label>

  <label>
    Fecha límite
    <input type="datetime-local" bind:value={deadline} required />
  </label>

  <label>
    Prioridad
    <select bind:value={priority}>
      <option value="LOW">Baja</option>
      <option value="MEDIUM">Media</option>
      <option value="HIGH">Alta</option>
    </select>
  </label>

  <label>
    Adjuntar archivo
    <input type="file" on:change={handleFile} accept="image/*,.pdf,.doc,.docx" />
  </label>

  <button type="submit">Crear tarea</button>
</form>

<style>
  .task-form {
    display: grid;
    gap: 0.75rem;
    background: white;
    padding: 1rem;
    border-radius: 0.75rem;
    border: 1px solid var(--border);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    font-weight: 600;
  }

  textarea,
  input,
  select {
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    padding: 0.5rem;
    font: inherit;
  }

  button {
    background: #2563eb;
    color: white;
    border: none;
    padding: 0.7rem 1rem;
    border-radius: 0.5rem;
    cursor: pointer;
  }
</style>


