<script lang="ts">
  import type { Hospital } from '../../utils/hospital-schema';

  let { hospital } = $props<{ hospital: Hospital }>();
</script>

<!-- 
  Card following the card-marketing style from DESIGN.md:
  BackgroundColor: canvas (#ffffff)
  BorderColor: hairline (#ebebeb)
  Shadow: Level 3 Soft Stack
  Padding: spacing.lg (24px)
-->
<div class="bg-white border border-hairline rounded-md p-6 shadow-[0px_2px_2px_#0000000a,0px_8px_8px_-8px_#0000000a] transition-all hover:border-hairline-strong relative flex flex-col h-full group hover-lift cursor-pointer">
  <div class="flex justify-between items-start gap-4 mb-4">
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 bg-canvas-soft rounded-sm border border-hairline flex items-center justify-center overflow-hidden shrink-0">
        <!-- Placeholder for hospital logo -->
        <span class="text-[10px] font-mono text-mute uppercase tracking-widest">{hospital.name.charAt(0)}</span>
      </div>
      <div class="space-y-0.5">
        <h4 class="text-ink font-semibold tracking-tight text-[16px] leading-tight">
          {hospital.name}
        </h4>
        <p class="text-mute text-[12px] font-medium uppercase tracking-wider">
          {hospital.city}
        </p>
      </div>
    </div>
    
    {#if hospital.featured}
      <span class="bg-canvas-soft text-body text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border border-hairline shrink-0">
        Featured
      </span>
    {/if}
  </div>

  <div class="space-y-3 mt-auto pt-4 border-t border-hairline border-dashed">
    <div class="flex items-center gap-2 text-mute text-[13px]">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.79 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
      {hospital.phone}
    </div>
    
    <a 
      href={hospital.website} 
      target="_blank" 
      rel="noopener noreferrer"
      class="text-link hover:text-link-deep text-[13px] font-semibold inline-flex items-center gap-1 no-underline transition-colors"
    >
      Visit Website <span class="text-mute transition-transform group-hover:translate-x-0.5">→</span>
    </a>
  </div>
</div>
