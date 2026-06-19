<script lang="ts">
  import { fade, slide } from 'svelte/transition';
  import { estimateBP, type BPResult, type UserInput } from '../../utils/bp-engine';
  import { UserInputSchema } from '../../utils/bp-engine/schema';
  import { estimatePulse, type PulseResult } from '../../utils/pulse-engine';
  import ShareCard from './ShareCard.svelte';
  import FamilyShareCTA from './FamilyShareCTA.svelte';
  import HospitalSection from './HospitalSection.svelte';
  import PediatricReport from './PediatricReport.svelte';
  import { analytics } from '../../utils/analytics';
  import { onMount } from 'svelte';

  let ageValue = $state(30);
  let ageUnit = $state<'days' | 'weeks' | 'months' | 'years'>('years');
  let sex = $state<'male' | 'female'>('male');
  let heightCm = $state(175);
  let weightKg = $state(70);
  let gestationalAgeWeeks = $state(40);

  // History state
  let history = $state<any[]>([]);
  let saveStatus = $state<'idle' | 'success'>('idle');
  let currentLocalDate = $state("");

  onMount(() => {
    currentLocalDate = new Date().toLocaleDateString();
    try {
      const saved = localStorage.getItem('bp_history');
      if (saved) {
        history = JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load history from localStorage', e);
      history = [];
    }
  });

  function saveToHistory(sys: string, dia: string, pulse: string) {
    if (saveStatus === 'success') return;

    const entry = {
      sys,
      dia,
      pulse,
      date: new Date().toLocaleDateString(),
      timestamp: Date.now()
    };

    // Prevent identical duplicates (check sys, dia, pulse)
    const isDuplicate = history.some(item => 
      item.sys === entry.sys && 
      item.dia === entry.dia && 
      item.pulse === entry.pulse
    );

    if (isDuplicate) {
      saveStatus = 'success';
      setTimeout(() => { saveStatus = 'idle'; }, 2000);
      return;
    }

    const newHistory = [entry, ...history].slice(0, 5);
    history = newHistory;
    
    try {
      localStorage.setItem('bp_history', JSON.stringify(newHistory));
      saveStatus = 'success';
      analytics.trackSaveReading({ sys, dia, pulse });
      setTimeout(() => { saveStatus = 'idle'; }, 2000);
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }

  function deleteHistoryItem(timestamp: number) {
    const newHistory = history.filter(item => item.timestamp !== timestamp);
    history = newHistory;
    try {
      localStorage.setItem('bp_history', JSON.stringify(newHistory));
    } catch (e) {
      console.error('Failed to update localStorage after delete', e);
    }
  }

  function clearHistory() {
    if (typeof window !== 'undefined' && confirm('Are you sure you want to clear all history?')) {
      history = [];
      try {
        localStorage.removeItem('bp_history');
        analytics.trackClearHistory();
      } catch (e) {
        console.error('Failed to clear localStorage', e);
      }
    }
  }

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

  // Track result generation once per input set
  let lastTracked = $state("");
  $effect(() => {
    if (estimation.result && estimation.pulseResult) {
      const sys = formatRange(estimation.result.systolicRange);
      const dia = formatRange(estimation.result.diastolicRange);
      const pulse = `${estimation.pulseResult.pulseRange[0]}–${estimation.pulseResult.pulseRange[1]}`;
      const currentId = `${ageValue}-${sex}-${sys}-${dia}-${pulse}`;
      
      if (currentId !== lastTracked) {
        analytics.trackResultGenerated({
          age: ageValue,
          sex,
          sys,
          dia,
          pulse
        });
        lastTracked = currentId;
      }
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

  const getExplanation = $derived(() => {
    if (!estimation.result || !estimation.pulseResult) return "";
    
    const isAdult = ageUnit === 'years' && ageValue >= 18;
    if (isAdult) {
      return "These ranges represent the typical healthy blood pressure and pulse for an adult of your age and body composition based on clinical population data.";
    } else {
      const group = estimation.pulseResult.ageGroup.toLowerCase();
      return `These ranges represent the typical healthy blood pressure and pulse for a ${group} of this age and size according to pediatric clinical standards.`;
    }
  });

  const getNextSteps = $derived(() => {
    return [
      "Sit quietly for 5 minutes before taking a measurement.",
      "Take multiple readings throughout the day for a more accurate average.",
      "Contact a healthcare professional if your actual readings are consistently outside these estimated ranges."
    ];
  });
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

      <div class="pt-4">
        <button 
          onclick={() => {
            if (estimation.result && estimation.pulseResult) {
              const sys = formatRange(estimation.result.systolicRange);
              const dia = formatRange(estimation.result.diastolicRange);
              const pulse = `${estimation.pulseResult.pulseRange[0]}–${estimation.pulseResult.pulseRange[1]}`;
              saveToHistory(sys, dia, pulse);
            }
          }}
          class="w-full bg-primary text-white h-12 rounded-full font-bold text-[16px] shadow-sm hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-70"
          disabled={saveStatus === 'success' || !estimation.result}
        >
          {saveStatus === 'success' ? 'Saved to History' : 'Save This Reading'}
        </button>
      </div>
    </div>
  </div>

  <!-- Results Section -->
  <div class="bg-canvas-soft border-t border-hairline p-6 md:p-8 relative overflow-hidden min-h-[400px]">
    {#if estimation.result && estimation.pulseResult}
      <div transition:fade={{ duration: 400 }} class="relative z-10 space-y-12">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div class="lg:col-span-2 space-y-10">
            <!-- 1. Blood Pressure Result -->
            <div class="space-y-4">
              <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div class="space-y-1">
                  <span class="text-mute text-[10px] font-mono uppercase tracking-[0.2em] block stagger-1">Blood Pressure Result</span>
                  <div class="flex items-baseline gap-2 stagger-2">
                    <span class="text-3xl md:text-4xl font-bold tracking-tight text-ink tabular-nums whitespace-nowrap">
                      {formatRange(estimation.result.systolicRange)} / {formatRange(estimation.result.diastolicRange)}
                    </span>
                    <span class="text-body text-sm font-medium">mmHg</span>
                  </div>
                  <span class="text-mute text-[10px] font-medium tracking-wide block">Systolic / Diastolic Range</span>
                </div>
                
                <div class="flex flex-col gap-1.5 stagger-3">
                  <span class="text-mute text-[10px] uppercase tracking-wider font-semibold">Reading Reliability</span>
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full {estimation.result.reliability === 'Very Reliable' ? 'bg-blue-500' : 'bg-amber-500'}"></span>
                    <span class="text-ink font-semibold text-xs">{estimation.result.reliability}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. Pulse Result -->
            <div class="space-y-4 pt-8 border-t border-hairline">
              <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div class="space-y-1">
                  <span class="text-mute text-[10px] font-mono uppercase tracking-[0.2em] block stagger-1">Pulse Result</span>
                  <div class="flex items-baseline gap-2 stagger-2">
                    <span class="text-3xl md:text-4xl font-bold tracking-tight text-ink tabular-nums whitespace-nowrap">
                      {estimation.pulseResult.pulseRange[0]}–{estimation.pulseResult.pulseRange[1]}
                    </span>
                    <span class="text-body text-sm font-medium">BPM</span>
                  </div>
                  <span class="text-mute text-[10px] font-medium tracking-wide block">Normal Resting Range</span>
                </div>

                <div class="flex flex-col gap-1.5 stagger-3">
                  <span class="text-mute text-[10px] uppercase tracking-wider font-semibold">Reading Reliability</span>
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full {estimation.pulseResult.reliability === 'Very Reliable' ? 'bg-blue-500' : 'bg-amber-500'}"></span>
                    <span class="text-ink font-semibold text-xs">{estimation.pulseResult.reliability}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Gamified Percentile -->
            {#if estimation.result.percentileRanking}
            <div class="space-y-4 pt-8 border-t border-hairline mt-8">
              <div class="p-6 bg-gradient-to-r from-violet/5 to-cyan/5 rounded-lg border border-primary/20 shadow-sm relative overflow-hidden">
                  <div class="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-xl pointer-events-none"></div>
                  <h4 class="text-[12px] font-bold text-primary flex items-center gap-2 uppercase tracking-wider mb-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 12 2"/></svg>
                      Cardio Health Potential
                  </h4>
                  <p class="text-[18px] md:text-[20px] font-extrabold text-ink tracking-tight mb-2">
                    {estimation.result.percentileRanking}
                  </p>
                  <p class="text-[11px] text-mute font-medium max-w-sm">
                    Based on your demographic profile compared against clinical population data.
                  </p>
              </div>
            </div>
            {/if}

            <!-- Professional Medical Advice Alert -->
            <div class="space-y-4 pt-8 border-t border-hairline p-6 bg-amber-50 rounded-lg border border-amber-200 shadow-sm">
                <h4 class="text-[16px] font-bold text-amber-900 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-amber-600"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    Important: Seek Professional Medical Advice
                </h4>
                <p class="text-[14px] text-amber-900 leading-relaxed">
                  These estimations are for educational purposes only and cannot replace the expert diagnostic judgment of a physician. Please consult a qualified healthcare professional regarding these results, especially if your readings fall outside typical ranges or you have underlying health concerns.
                </p>
                <p class="text-[11px] text-amber-800 italic">
                  "This tool is for informational purposes only and is not medical advice."
                </p>
                
                <div class="pt-4 border-t border-amber-200 mt-4">
                    <p class="text-[14px] font-semibold text-amber-900 mb-3">Checking a reading for a parent or grandparent?</p>
                    <FamilyShareCTA />
                </div>
            </div>
          </div>

          <!-- Share Card (Feature 1) -->
          <div class="space-y-6">
            <ShareCard 
              sys={formatRange(estimation.result.systolicRange)}
              dia={formatRange(estimation.result.diastolicRange)}
              pulse={`${estimation.pulseResult.pulseRange[0]}–${estimation.pulseResult.pulseRange[1]}`}
              date={currentLocalDate}
              ranking={estimation.result.percentileRanking}
            />

            <!-- History Section (Feature 2) -->
            {#if history.length > 0}
              <div class="bg-white border border-hairline rounded-lg p-5 shadow-sm space-y-4">
                <div class="flex justify-between items-center">
                  <h5 class="text-[13px] font-bold text-ink">Recent History</h5>
                  <button 
                    onclick={clearHistory}
                    class="text-[11px] text-mute hover:text-error transition-colors"
                  >
                    Clear All
                  </button>
                </div>
                <div class="space-y-3">
                  {#each history as item}
                    <div class="flex justify-between items-center text-[12px] pb-2 border-b border-hairline last:border-0 last:pb-0 group">
                      <div>
                        <p class="font-bold text-ink">{item.sys}/{item.dia} <span class="text-[10px] font-normal text-mute">mmHg</span></p>
                        <p class="text-mute">{item.pulse} <span class="text-[10px]">BPM</span></p>
                      </div>
                      <div class="flex flex-col items-end gap-1">
                        <span class="text-[10px] text-mute">{item.date}</span>
                        <button 
                          onclick={() => deleteHistoryItem(item.timestamp)}
                          class="opacity-0 group-hover:opacity-100 text-[10px] text-error hover:underline transition-opacity"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  {/each}
                </div>
              </div>
            {/if}
          </div>
        </div>

        <!-- 4. Recommended Next Steps -->
        <div class="space-y-3 pt-8 border-t border-hairline">
          <span class="text-mute text-[10px] font-mono uppercase tracking-[0.2em] block">What You Can Do Next</span>
          <ul class="space-y-2">
            {#each getNextSteps() as step}
              <li class="text-[13px] text-body flex items-start gap-2.5">
                <span class="mt-1.5 w-1.5 h-1.5 bg-hairline-strong rounded-full shrink-0"></span>
                {step}
              </li>
            {/each}
          </ul>
        </div>

        <!-- Simplified Info Panel -->
        <div class="pt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="space-y-3">
            <span class="text-mute text-[10px] font-mono uppercase tracking-wider">Primary Source & Method</span>
            <p class="text-[12px] text-mute leading-relaxed">
              Calculated using {estimation.result.method}. Data sourced from {estimation.result.source}.
            </p>
            <a href="/docs/sources" class="text-link hover:text-link-deep text-[12px] font-semibold inline-flex items-center gap-1 no-underline group">
              View data audit log <span class="group-hover:translate-x-1 transition-transform inline-block">→</span>
            </a>
          </div>

          {#if estimation.result.limitations}
            <div transition:slide={{ duration: 300 }} class="space-y-3 p-5 bg-white rounded-lg border border-hairline shadow-sm">
              <h5 class="text-[10px] font-bold text-ink uppercase tracking-wider flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-amber-500"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Clinical Limitations
              </h5>
              <ul class="space-y-1.5">
                {#each estimation.result.limitations as limitation}
                  <li class="text-[11px] text-body leading-normal flex items-start gap-2">
                    <span class="mt-1.5 w-1 h-1 bg-mute rounded-full shrink-0"></span>
                    {limitation}
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </div>

        <!-- Hospital Section (Feature 5) -->
        <HospitalSection />

        <!-- Pediatric Report (Phase 2: Parent's Peace of Mind) -->
        {#if ageUnit !== 'years' || ageValue < 18}
          <PediatricReport
            {ageValue}
            {ageUnit}
            {sex}
            systolicRange={estimation.result.systolicRange}
            diastolicRange={estimation.result.diastolicRange}
            pulseRange={estimation.pulseResult.pulseRange}
            reliability={estimation.result.reliability}
            source={estimation.result.source}
            method={estimation.result.method}
            ageGroup={estimation.pulseResult.ageGroup}
          />
        {/if}

        <!-- 5. Educational Disclaimer -->
        <div class="pt-12 mt-12 border-t border-hairline text-center">
          <p class="text-[11px] text-mute leading-relaxed italic max-w-xl mx-auto">
            This tool provides general educational information and is not a medical diagnosis. Consult a healthcare professional for medical advice.
          </p>
        </div>
      </div>
    {:else}
      <div transition:fade={{ duration: 200 }} class="relative z-10 py-12 text-center space-y-4">
        <div class="w-10 h-10 border-[3px] border-hairline border-t-primary rounded-full animate-spin mx-auto"></div>
        <p class="text-body text-sm font-medium">Calculating estimation based on inputs...</p>
      </div>
    {/if}
    
    <!-- Animated decoration -->
    <div class="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-primary/10 via-violet/5 to-transparent blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none animate-pulse"></div>
    <div class="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-cyan/10 to-transparent blur-[100px] translate-y-1/2 -translate-x-1/2 pointer-events-none opacity-60"></div>
  </div>
</div>

<style>
  input::-webkit-outer-spin-button,
  input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
</style>
