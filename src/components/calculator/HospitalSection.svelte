<script lang="ts">
  import { getHospitalPartners, hospitalPartnersEnabled } from '../../utils/hospital-service';
  import HospitalCard from '../ui/HospitalCard.svelte';
  import { analytics } from '../../utils/analytics';
  import { onMount } from 'svelte';
  import type { Hospital } from '../../utils/hospital-schema';

  let hospitals = $state<Hospital[]>([]);

  onMount(async () => {
    hospitals = await getHospitalPartners();
  });

  function handleHospitalClick(hospital: Hospital) {
    analytics.trackHospitalClick(hospital.id, hospital.name);
  }
</script>

{#if hospitalPartnersEnabled}
  <section class="py-12 border-t border-hairline mt-12">
    <div class="space-y-8">
      <div class="space-y-2">
        <h3 class="text-2xl font-bold tracking-tight text-ink">Need Professional Medical Advice?</h3>
        <p class="text-body text-sm max-w-2xl">
          Consult a qualified healthcare professional if you have concerns about your blood pressure or pulse readings.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        {#each hospitals as hospital}
          <div onclick={() => handleHospitalClick(hospital)}>
            <HospitalCard {hospital} />
          </div>
        {/each}
        
        <!-- Placeholder for future sponsors -->
        <div class="bg-canvas-soft border border-hairline border-dashed rounded-md p-6 flex flex-col items-center justify-center text-center space-y-3 min-h-[160px]">
          <div class="w-10 h-10 rounded-full bg-white border border-hairline flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-mute"><path d="M12 5v14M5 12h14"/></svg>
          </div>
          <div class="space-y-1">
            <p class="text-[13px] font-semibold text-ink">Partner With Us</p>
            <p class="text-[11px] text-mute">Reach thousands of users checking their vitals daily.</p>
          </div>
        </div>
      </div>
    </div>
  </section>
{/if}
