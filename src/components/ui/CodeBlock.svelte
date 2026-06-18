<script lang="ts">
  import { fade } from 'svelte/transition';

  let { code, label = "Formula" } = $props<{ code: string, label?: string }>();
  let copied = $state(false);

  async function copyToClipboard() {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
      setTimeout(() => copied = false, 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  }
</script>

<div class="relative group reveal-visible stagger-1">
  <div class="absolute -top-3 left-4 px-2 py-0.5 bg-primary text-white text-[10px] font-mono uppercase tracking-widest rounded-sm z-10">
    {label}
  </div>
  <div class="bg-primary p-sp-xl rounded-lg shadow-xl border border-white/5 relative overflow-hidden">
    <!-- Subtle decoration -->
    <div class="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
    
    <code class="text-white bg-transparent p-0 block font-mono text-sm md:text-base leading-relaxed break-all">
      {code}
    </code>
    
    <button 
      onclick={copyToClipboard}
      class="absolute top-4 right-4 p-2 rounded-md bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all active:scale-90"
      aria-label="Copy to clipboard"
    >
      {#if copied}
        <div transition:fade={{ duration: 150 }} class="flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <span class="text-[10px] font-bold uppercase">Copied</span>
        </div>
      {:else}
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      {/if}
    </button>
  </div>
</div>
