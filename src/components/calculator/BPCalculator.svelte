<script lang="ts">
  import { fade, slide } from 'svelte/transition';
  import { estimateBP, type BPResult, type UserInput } from '../../utils/bp-engine';
  import { UserInputSchema } from '../../utils/bp-engine/schema';
  import { estimatePulse, type PulseResult } from '../../utils/pulse-engine';
  import MedicalSupportSection from './MedicalSupportSection.svelte';

  let ageValue = $state(30);
  let ageUnit = $state<'days' | 'weeks' | 'months' | 'years'>('years');
  let sex = $state<'male' | 'female'>('male');
  let heightCm = $state(175);
  let weightKg = $state(70);
  let gestationalAgeWeeks = $state(40);

  const estimation = $derived.by(() => {
    try {
      const input: UserInput = {
        ageValue,
        ageUnit,
        sex,
        heightCm,
        weightKg,
        gestationalAgeWeeks
      };
      
      // Basic validation
      UserInputSchema.parse(input);
      const result = estimateBP(input);
      const pulseResult = estimatePulse({
        ageValue,
        ageUnit,
        sex,
        heightCm,
        weightKg
      });
      return { result, pulseResult, error: null };
    } catch (e: any) {
      return { 
        result: null, 
        pulseResult: null, 
        error: e.errors?.[0]?.message || "Invalid input" 
      };
    }
  });

  const ageUnits = [
    { label: 'Years', value: 'years' },
    { label: 'Months', value: 'months' },
    { label: 'Weeks', value: 'weeks' },
    { label: 'Days', value: 'days' }
  ];

  function formatRange(range: [number, number]) {
    return `${range[0]}–${range[1]}`;
  }
</script>

<div id="calculator" class="w-full bg-white border border-hairline rounded-lg shadow-[0px_2px_2px_#0000000a,0px_8px_8px_-8px_#0000000a] overflow-hidden">
  <div class="p-6 md:p-8 space-y-8">
    <!-- Form Section -->
    <div class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
        <div class="space-y-2">
          <label class="block text-[13px] font-medium text-body" for="age">Current Age</label>
          <div class="flex gap-2">
            <input 
              id="age"
              type="number" 
              bind:value={ageValue}
              class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all duration-200"
              min="0"
            />
            <select 
              bind:value={ageUnit}
              class="h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all cursor-pointer duration-200"
            >
              {#each ageUnits as unit}
                <option value={unit.value}>{unit.label}</option>
              {/each}
            </select>
          </div>
        </div>

        <div class="space-y-2">
          <span class="block text-[13px] font-medium text-body">Sex at Birth</span>
          <div class="flex gap-2 h-10">
            <button 
              class="flex-1 rounded-sm border text-[13px] font-medium transition-all duration-200 active:scale-95 {sex === 'male' ? 'bg-primary text-white border-primary shadow-sm' : 'bg-white text-body border-hairline hover:border-hairline-strong'}"
              onclick={() => sex = 'male'}
            >
              Male
            </button>
            <button 
              class="flex-1 rounded-sm border text-[13px] font-medium transition-all duration-200 active:scale-95 {sex === 'female' ? 'bg-primary text-white border-primary shadow-sm' : 'bg-white text-body border-hairline hover:border-hairline-strong'}"
              onclick={() => sex = 'female'}
            >
              Female
            </button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
        <div class="space-y-2">
          <label class="block text-[13px] font-medium text-body" for="height">Height (cm)</label>
          <input 
            id="height"
            type="number" 
            bind:value={heightCm}
            class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all duration-200"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-[13px] font-medium text-body" for="weight">Weight (kg)</label>
          <input 
            id="weight"
            type="number" 
            bind:value={weightKg}
            class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all duration-200"
          />
        </div>
      </div>

      {#if ageUnit === 'days' || ageUnit === 'weeks' || (ageUnit === 'months' && ageValue < 1)}
        <div class="space-y-3 p-4 bg-canvas-soft rounded-md border border-hairline border-dashed">
          <div class="space-y-1">
            <label class="block text-[12px] font-semibold text-body uppercase tracking-wider" for="ga">Gestational Age (Weeks)</label>
            <input 
              id="ga"
              type="number" 
              bind:value={gestationalAgeWeeks}
              class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary/30 transition-all"
              min="24"
              max="42"
            />
          </div>
          <p class="text-[11px] text-mute italic">Crucial for neonates to determine developmental trajectory.</p>
        </div>
      {/if}
    </div>
  </div>

  <!-- Results Section -->
  <div class="bg-canvas-soft border-t border-hairline p-6 md:p-8 relative overflow-hidden min-h-[400px]">
    {#if estimation.result && estimation.pulseResult}
      <div transition:fade={{ duration: 400 }} class="relative z-10 space-y-12">
        <!-- Blood Pressure Card -->
        <div class="space-y-8 reveal-visible">
          <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
            <div class="space-y-2 min-w-0 flex-1">
              <span class="text-mute text-[10px] font-mono uppercase tracking-[0.2em] block stagger-1">Estimated Healthy BP Range</span>
              <div class="flex flex-col gap-1">
                <div class="flex items-baseline gap-2 flex-nowrap overflow-hidden stagger-2">
                  <span class="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink tabular-nums whitespace-nowrap">
                    {formatRange(estimation.result.systolicRange)} / {formatRange(estimation.result.diastolicRange)}
                  </span>
                  <span class="text-body text-sm md:text-base font-medium whitespace-nowrap">mmHg</span>
                </div>
                <span class="text-mute text-[11px] font-medium tracking-wide block stagger-3">Systolic / Diastolic</span>
              </div>
            </div>
            
            <div class="flex flex-col sm:flex-row lg:flex-col gap-6 sm:gap-12 lg:gap-4 shrink-0 stagger-3">
              <div class="space-y-1">
                <span class="text-mute text-[10px] uppercase tracking-wider font-semibold">BP Confidence</span>
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full {estimation.result.confidence === 'High' ? 'bg-blue-500' : 'bg-amber-500'}"></span>
                  <span class="text-ink font-semibold text-sm">{estimation.result.confidence}</span>
                </div>
              </div>
              <div class="space-y-1">
                <span class="text-mute text-[10px] uppercase tracking-wider font-semibold">BP Method</span>
                <span class="text-ink font-semibold text-sm block">{estimation.result.method}</span>
              </div>
            </div>
          </div>

          <div class="pt-8 border-t border-hairline grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div class="space-y-2">
              <span class="text-mute text-[10px] font-mono uppercase tracking-wider">BP Primary Source</span>
              <p class="text-[13px] text-ink font-medium leading-relaxed">{estimation.result.source}</p>
              <a href="/docs/sources" class="text-link hover:text-link-deep text-[13px] font-semibold inline-flex items-center gap-1 no-underline group">
                View data audit log <span class="text-mute group-hover:translate-x-1 transition-transform inline-block">→</span>
              </a>
            </div>
            
            {#if estimation.result.limitations}
              <div transition:slide={{ duration: 300 }} class="space-y-2 p-4 bg-white rounded-md border border-hairline shadow-sm">
                <h5 class="text-[10px] font-bold text-ink uppercase tracking-wider flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-amber-500"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  BP Limitations
                </h5>
                <ul class="space-y-1">
                  {#each estimation.result.limitations as limitation}
                    <li class="text-[11px] text-body leading-normal flex items-start gap-2">
                      <span class="mt-1 w-1 h-1 bg-mute rounded-full shrink-0"></span>
                      {limitation}
                    </li>
                  {/each}
                </ul>
              </div>
            {/if}
          </div>
        </div>

        <!-- Pulse Card -->
        <div class="pt-12 border-t border-hairline space-y-8 reveal-visible">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div class="space-y-2 min-w-0">
              <span class="text-mute text-[10px] font-mono uppercase tracking-[0.2em] block">Normal Pulse Range</span>
              <div class="flex items-baseline gap-2 flex-nowrap overflow-hidden">
                <span class="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink tabular-nums whitespace-nowrap">
                  {estimation.pulseResult.pulseRange[0]}–{estimation.pulseResult.pulseRange[1]}
                </span>
                <span class="text-body text-sm sm:text-base font-medium whitespace-nowrap">bpm</span>
              </div>
            </div>
            
            <div class="flex gap-8">
              <div class="space-y-1">
                <span class="text-mute text-[10px] uppercase tracking-wider font-semibold">Age Group</span>
                <span class="text-ink font-semibold text-sm block">{estimation.pulseResult.ageGroup}</span>
              </div>
              <div class="space-y-1">
                <span class="text-mute text-[10px] uppercase tracking-wider font-semibold">Calculated BMI</span>
                <span class="text-ink font-semibold text-sm block">{estimation.pulseResult.bmi}</span>
              </div>
            </div>
          </div>

          <div class="p-4 bg-white/50 rounded-md border border-hairline border-dashed">
            <p class="text-[11px] text-mute leading-relaxed italic">
              <strong>Medical Disclaimer:</strong> This pulse range is an estimate based on age, gender, and body composition. Actual resting heart rate may vary because of fitness level, medications, illness, stress, sleep, caffeine intake, and other factors. This tool is for educational purposes only and is not medical advice.
            </p>
          </div>
        </div>

        <!-- Medical Support Section -->
        <div class="reveal-visible stagger-5">
          <MedicalSupportSection />
        </div>
      </div>
    {:else}
      <div transition:fade={{ duration: 200 }} class="relative z-10 py-12 text-center space-y-4">
        <div class="w-10 h-10 border-[3px] border-hairline border-t-primary rounded-full animate-spin mx-auto"></div>
        <p class="text-body text-sm font-medium">Calculating estimation based on inputs...</p>
      </div>
    {/if}
    
    <!-- Subtle decoration -->
    <div class="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/5 to-transparent blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
  </div>
</div>

<style>
  input::-webkit-outer-spin-button,
  input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
</style>
