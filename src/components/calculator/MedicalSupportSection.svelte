<script lang="ts">
  import { fade, slide } from 'svelte/transition';
  import type { Hospital } from '../../utils/hospital-schema';
  import { getHospitalPartners, hospitalPartnersEnabled } from '../../utils/hospital-service';
  import HospitalCard from '../ui/HospitalCard.svelte';

  let hospitals = $state<Hospital[]>([]);
  let showSupportDetails = $state(false);
  let isLoading = $state(false);

  async function handleFindSupport() {
    showSupportDetails = !showSupportDetails;
    if (showSupportDetails && hospitalPartnersEnabled && hospitals.length === 0) {
      isLoading = true;
      try {
        hospitals = await getHospitalPartners();
      } catch (error) {
        console.error('Failed to fetch hospital partners:', error);
      } finally {
        isLoading = false;
      }
    }
  }
</script>

<!-- Using pt-sp-xl (32px) to provide a clear but integrated separation -->
<div class="pt-sp-xl border-t border-hairline">
  <div class="bg-amber-50 border border-amber-100 rounded-xl p-sp-lg shadow-sm reveal-visible">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-sp-lg">
      <div class="flex gap-sp-md items-start">
        <!-- Prominent Advisory Icon -->
        <div class="mt-1 p-sp-xs bg-white rounded-lg shadow-sm text-amber-500 shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        
        <div class="space-y-1">
          <h3 class="text-amber-900 font-bold tracking-tight text-[18px]">
            Not in the normal range?
          </h3>
          <p class="text-amber-800 text-[14px] max-w-xl leading-relaxed font-medium">
            If your blood pressure or pulse is not in the normal range shown above, consider talking to a doctor.
          </p>
        </div>
      </div>
      
      <!-- Primary Action Button -->
      <button 
        class="px-sp-xl h-11 rounded-full bg-primary text-white text-[15px] font-bold shadow-md hover:opacity-90 active:scale-95 transition-all shrink-0 flex items-center justify-center stagger-1"
        onclick={handleFindSupport}
      >
        {showSupportDetails ? 'Hide Support' : 'Find Medical Support'}
      </button>
    </div>
  </div>

  {#if showSupportDetails}
    <div transition:slide={{ duration: 400 }} class="space-y-sp-lg pt-sp-lg">
      {#if !hospitalPartnersEnabled}
        <div transition:fade={{ duration: 300 }} class="p-sp-xl bg-white border border-hairline rounded-xl text-center space-y-sp-sm shadow-[0px_2px_2px_#0000000a,0px_8px_8px_-8px_#0000000a]">
          <div class="inline-flex items-center gap-2 px-sp-sm py-1 bg-canvas-soft border border-hairline rounded-full mb-2">
            <span class="w-1.5 h-1.5 bg-mute rounded-full animate-pulse"></span>
            <span class="text-[10px] font-bold text-mute uppercase tracking-widest">Hospital Partners Coming Soon</span>
          </div>
          <p class="text-[14px] text-body max-w-sm mx-auto leading-relaxed">
            We are working with healthcare providers to help users find professional medical support.
          </p>
        </div>
      {:else}
        <div transition:fade={{ duration: 400 }} class="space-y-sp-md">
          <div class="flex items-baseline justify-between gap-4 reveal-visible">
            <h4 class="text-ink font-semibold tracking-tight text-[16px] stagger-1">
              Partner Hospitals
            </h4>
            <span class="text-mute text-[12px] font-medium uppercase tracking-wider stagger-2">Verified providers</span>
          </div>
          
          {#if isLoading}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-sp-lg animate-pulse">
              {#each Array(2) as _}
                <div class="h-40 bg-canvas-soft border border-hairline rounded-md"></div>
              {/each}
            </div>
          {:else}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-sp-lg reveal-visible">
              {#each hospitals as hospital, i (hospital.id)}
                <div class="stagger-{i + 1}">
                  <HospitalCard {hospital} />
                </div>
              {/each}
            </div>
          {/if}
        </div>
      {/if}

      <!-- Informational Notice (card-soft style) -->
      <div class="p-sp-md bg-white border border-hairline rounded-md shadow-sm reveal-visible stagger-4">
        <div class="flex gap-sp-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-mute shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <p class="text-[12px] text-mute leading-relaxed">
            <strong>Informational Notice:</strong> This tool does not provide medical advice, diagnosis, or treatment. It is intended for educational purposes only. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
          </p>
        </div>
      </div>
    </div>
  {/if}
</div>
