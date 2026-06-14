<script lang="ts">
  import { fade } from 'svelte/transition';

  interface Column {
    key: string;
    label: string;
    class?: string;
    tooltip?: string;
  }

  let { columns, data } = $props<{ 
    columns: Column[], 
    data: Record<string, any>[] 
  }>();

  let hoveredRow = $state<number | null>(null);
</script>

<div class="overflow-x-auto border border-hairline rounded-md bg-white shadow-sm reveal-visible stagger-1">
  <table class="w-full text-left text-sm border-collapse">
    <thead class="bg-canvas-soft border-b border-hairline">
      <tr>
        {#each columns as col}
          <th class="p-sp-md font-semibold text-ink whitespace-nowrap group relative">
            {col.label}
            {#if col.tooltip}
              <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-primary text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-normal w-32 text-center shadow-lg">
                {col.tooltip}
              </div>
            {/if}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody class="divide-y divide-hairline">
      {#each data as row, i}
        <tr 
          class="transition-colors duration-150 {hoveredRow === i ? 'bg-canvas-soft-2' : ''}"
          onmouseenter={() => hoveredRow = i}
          onmouseleave={() => hoveredRow = null}
        >
          {#each columns as col}
            <td class="p-sp-md {col.class || ''} {typeof row[col.key] === 'number' ? 'tabular-nums' : ''}">
              {@html row[col.key]}
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  th {
    user-select: none;
  }
</style>
