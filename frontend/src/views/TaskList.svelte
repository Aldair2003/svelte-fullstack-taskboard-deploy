<script lang="ts">
  import type { Task } from '../models/task';
  import AttachmentPreview from './AttachmentPreview.svelte';
  import { TaskController } from '../controllers/TaskController';

  export let items: Task[] = [];

  const toggle = (task: Task) => TaskController.toggleCompletion(task.id, !task.completed);
  const remove = (task: Task) => TaskController.remove(task.id);

  const isOverdue = (task: Task) => !task.completed && new Date(task.deadline) < new Date();
  const isDueSoon = (task: Task) => !task.completed && new Date(task.deadline).getTime() - Date.now() < 48 * 60 * 60 * 1000;
</script>

<section class="task-list">
  {#if items.length === 0}
    <p class="empty">No hay tareas registradas.</p>
  {:else}
    {#each items as task}
      <article class={`task-card ${isOverdue(task) ? 'overdue' : ''} ${isDueSoon(task) ? 'due-soon' : ''}`}>
        <header>
          <div>
            <h3>{task.description}</h3>
            <small>Creada el {new Date(task.createdAt).toLocaleDateString()}</small>
          </div>
          <span class={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
        </header>
        <p>Fecha límite: {new Date(task.deadline).toLocaleString()}</p>

        {#if task.attachment}
          <AttachmentPreview attachment={task.attachment} />
        {/if}

        <footer>
          <label>
            <input type="checkbox" checked={task.completed} on:change={() => toggle(task)} />
            Completada
          </label>
          <button class="danger" on:click={() => remove(task)}>Eliminar</button>
        </footer>
      </article>
    {/each}
  {/if}
</section>

<style>
  .task-list {
    display: grid;
    gap: 1rem;
  }

  .task-card {
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    padding: 1rem;
    background: white;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }

  .task-card.overdue {
    border-color: #f87171;
    background: #fef2f2;
  }

  .task-card.due-soon {
    border-color: #facc15;
  }

  header {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    align-items: flex-start;
  }

  .priority {
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: bold;
  }

  .priority.low { background: #d1fae5; color: #047857; }
  .priority.medium { background: #fef3c7; color: #92400e; }
  .priority.high { background: #fee2e2; color: #b91c1c; }

  footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 1rem;
  }

  button.danger {
    background: #ef4444;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    cursor: pointer;
  }

  .empty {
    text-align: center;
    color: #6b7280;
  }
</style>


