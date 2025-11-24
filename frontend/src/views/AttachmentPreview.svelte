<script lang="ts">
  import type { Attachment } from '../models/task';

  export let attachment: Attachment;
</script>

<div class="attachment">
  <img src={attachment.previewUrl} alt="Vista previa" />
  <a href={attachment.fileUrl} target="_blank" rel="noopener noreferrer">Descargar</a>
</div>

<style>
  .attachment {
    margin-top: 0.75rem;
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  img {
    width: 120px;
    height: 90px;
    object-fit: cover;
    border-radius: 0.5rem;
  }

  a {
    color: #2563eb;
    text-decoration: underline;
    font-weight: 500;
  }
</style>


