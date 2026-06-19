<script lang="ts">
  import { fade, slide } from 'svelte/transition';
  import { estimateHeartAge, type HeartAgeInput, type HeartAgeResult } from '../../utils/heart-age-engine';

  let systolic = $state(120);
  let diastolic = $state(80);
  let chronologicalAge = $state(35);
  let sex = $state<'male' | 'female'>('male');
  let heightCm = $state(175);
  let weightKg = $state(75);

  let result = $state<HeartAgeResult | null>(null);
  let error = $state<string | null>(null);
  let shareStatus = $state<'idle' | 'copied'>('idle');
  let downloadStatus = $state<'idle' | 'loading'>('idle');

  let cardElement = $state<HTMLElement | null>(null);

  function calculate() {
    error = null;
    result = null;

    // Basic validation
    if (systolic < 60 || systolic > 250) {
      error = 'Systolic BP must be between 60 and 250 mmHg.';
      return;
    }
    if (diastolic < 40 || diastolic > 150) {
      error = 'Diastolic BP must be between 40 and 150 mmHg.';
      return;
    }
    if (chronologicalAge < 18 || chronologicalAge > 100) {
      error = 'Age must be between 18 and 100 for this tool.';
      return;
    }
    if (heightCm < 100 || heightCm > 250) {
      error = 'Please enter a valid height (100–250 cm).';
      return;
    }
    if (weightKg < 30 || weightKg > 300) {
      error = 'Please enter a valid weight (30–300 kg).';
      return;
    }

    const input: HeartAgeInput = {
      systolic,
      diastolic,
      chronologicalAge,
      sex,
      heightCm,
      weightKg,
    };

    result = estimateHeartAge(input);
  }

  async function copyShareText() {
    if (!result || typeof navigator === 'undefined') return;
    try {
      await navigator.clipboard.writeText(result.shareText);
      shareStatus = 'copied';
      setTimeout(() => { shareStatus = 'idle'; }, 2000);
    } catch (e) {
      console.error('Copy failed', e);
    }
  }

  function shareWhatsApp() {
    if (!result || typeof window === 'undefined') return;
    window.open(`https://wa.me/?text=${encodeURIComponent(result.shareText)}`, '_blank');
  }

  async function downloadCard() {
    if (!cardElement || downloadStatus === 'loading' || typeof window === 'undefined') return;
    downloadStatus = 'loading';
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(cardElement, {
        pixelRatio: 3,
      });
      const link = document.createElement('a');
      link.download = `mynormalbp-heart-age.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Download failed', err);
    } finally {
      setTimeout(() => { downloadStatus = 'idle'; }, 500);
    }
  }

  // Verdict color classes
  const verdictColors = {
    younger: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-900', age: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-800' },
    'on-track': { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-900', age: 'text-blue-600', badge: 'bg-blue-100 text-blue-800' },
    older: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-900', age: 'text-amber-600', badge: 'bg-amber-100 text-amber-800' },
  };
</script>

<div class="w-full bg-white border border-hairline rounded-lg shadow-[0px_2px_2px_#0000000a,0px_8px_8px_-8px_#0000000a] overflow-hidden">
  <div class="p-6 md:p-8 space-y-8">
    
    <!-- Explainer -->
    <div class="space-y-2">
      <p class="text-[13px] text-body leading-relaxed">
        Enter your <strong class="text-ink">actual measured blood pressure</strong> and your details below. The engine will estimate what age your cardiovascular health profile corresponds to, based on clinical population data.
      </p>
      <p class="text-[11px] text-mute italic">For adults (18+) only. This is a statistical estimate, not a medical diagnosis.</p>
    </div>

    <!-- Form -->
    <div class="space-y-6">
      <!-- BP Inputs -->
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <label class="block text-[13px] font-medium text-body" for="ha-systolic">Systolic (top number)</label>
          <div class="flex items-center gap-2">
            <input
              id="ha-systolic"
              type="number"
              bind:value={systolic}
              min="60" max="250"
              class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all duration-200"
            />
            <span class="text-mute text-[11px] shrink-0">mmHg</span>
          </div>
        </div>
        <div class="space-y-2">
          <label class="block text-[13px] font-medium text-body" for="ha-diastolic">Diastolic (bottom number)</label>
          <div class="flex items-center gap-2">
            <input
              id="ha-diastolic"
              type="number"
              bind:value={diastolic}
              min="40" max="150"
              class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all duration-200"
            />
            <span class="text-mute text-[11px] shrink-0">mmHg</span>
          </div>
        </div>
      </div>

      <!-- Age, Sex -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div class="space-y-2">
          <label class="block text-[13px] font-medium text-body" for="ha-age">Your Age</label>
          <input
            id="ha-age"
            type="number"
            bind:value={chronologicalAge}
            min="18" max="100"
            class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all duration-200"
          />
        </div>
        <div class="space-y-2">
          <span class="block text-[13px] font-medium text-body">Sex at Birth</span>
          <div class="flex gap-2 h-10">
            <button
              class="flex-1 rounded-sm border text-[13px] font-medium transition-all duration-200 active:scale-95 {sex === 'male' ? 'bg-primary text-white border-primary shadow-sm' : 'bg-white text-body border-hairline hover:border-hairline-strong'}"
              onclick={() => sex = 'male'}
            >Male</button>
            <button
              class="flex-1 rounded-sm border text-[13px] font-medium transition-all duration-200 active:scale-95 {sex === 'female' ? 'bg-primary text-white border-primary shadow-sm' : 'bg-white text-body border-hairline hover:border-hairline-strong'}"
              onclick={() => sex = 'female'}
            >Female</button>
          </div>
        </div>
      </div>

      <!-- Height, Weight -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div class="space-y-2">
          <label class="block text-[13px] font-medium text-body" for="ha-height">Height (cm)</label>
          <input
            id="ha-height"
            type="number"
            bind:value={heightCm}
            class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all duration-200"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-[13px] font-medium text-body" for="ha-weight">Weight (kg)</label>
          <input
            id="ha-weight"
            type="number"
            bind:value={weightKg}
            class="w-full h-10 px-3 bg-white border border-hairline rounded-sm text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 focus:border-hairline-strong transition-all duration-200"
          />
        </div>
      </div>

      {#if error}
        <div transition:slide={{ duration: 200 }} class="p-4 bg-red-50 border border-red-200 rounded-md">
          <p class="text-[13px] text-red-800">{error}</p>
        </div>
      {/if}

      <button
        onclick={calculate}
        class="w-full bg-primary text-white h-12 rounded-full font-bold text-[16px] shadow-sm hover:opacity-95 active:scale-[0.98] transition-all"
      >
        Calculate My Heart Age →
      </button>
    </div>
  </div>

  <!-- Results Section -->
  {#if result}
    <div transition:slide={{ duration: 400 }} class="bg-canvas-soft border-t border-hairline">
      <!-- Shareable Card (captured by html-to-image) -->
      <div
        bind:this={cardElement}
        class="relative overflow-hidden p-8 md:p-12 isolate {verdictColors[result.verdict].bg} border-b {verdictColors[result.verdict].border}"
      >
        <!-- Background glow -->
        <div class="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl -translate-y-1/4 translate-x-1/4 pointer-events-none"></div>

        <div class="relative z-10 space-y-8">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-mono uppercase tracking-[0.2em] {verdictColors[result.verdict].text} opacity-60">Heart Age Estimate</span>
            <span class="text-[10px] font-bold {verdictColors[result.verdict].badge} px-2.5 py-1 rounded-full uppercase tracking-wider">
              {result.verdictEmoji} {result.verdictLabel}
            </span>
          </div>

          <!-- Main Age Display -->
          <div class="flex items-end gap-8">
            <div class="space-y-1">
              <p class="text-[11px] font-semibold {verdictColors[result.verdict].text} opacity-50 uppercase tracking-wider">Your Age</p>
              <p class="text-5xl md:text-7xl font-extrabold {verdictColors[result.verdict].text} tabular-nums tracking-tighter">{result.chronologicalAge}</p>
            </div>
            <div class="pb-2 {verdictColors[result.verdict].text} opacity-30">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </div>
            <div class="space-y-1">
              <p class="text-[11px] font-semibold {verdictColors[result.verdict].text} opacity-50 uppercase tracking-wider">Heart Age</p>
              <p class="text-5xl md:text-7xl font-extrabold {verdictColors[result.verdict].age} tabular-nums tracking-tighter">{result.heartAge}</p>
            </div>
          </div>

          <p class="text-[13px] md:text-[14px] {verdictColors[result.verdict].text} leading-relaxed max-w-md">
            {result.insight}
          </p>

          <div class="pt-4 border-t {verdictColors[result.verdict].border} opacity-50">
            <p class="text-[10px] font-bold {verdictColors[result.verdict].text} opacity-60">MyNormalBP · mynormalbp.com</p>
          </div>
        </div>
      </div>

      <!-- Share Actions -->
      <div class="p-6 md:p-8 space-y-3">
        <p class="text-[11px] font-semibold text-mute uppercase tracking-wider">Share your Heart Age</p>
        <div class="grid grid-cols-1 gap-2">
          <button
            onclick={downloadCard}
            disabled={downloadStatus === 'loading'}
            class="h-12 bg-ink text-white rounded-full font-bold text-[14px] flex items-center justify-center gap-2 hover:bg-ink/90 active:scale-[0.98] transition-all shadow-md disabled:opacity-70"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            {downloadStatus === 'loading' ? 'Generating...' : 'Download Result Card'}
          </button>
          <div class="grid grid-cols-2 gap-2">
            <button
              onclick={shareWhatsApp}
              class="h-10 bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/20 rounded-full font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-[#25D366]/20 active:scale-[0.98] transition-all"
            >
              Share to WhatsApp
            </button>
            <button
              onclick={copyShareText}
              class="h-10 bg-white text-ink border border-hairline rounded-full font-bold text-[13px] flex items-center justify-center gap-2 hover:border-hairline-strong active:scale-[0.98] transition-all"
            >
              {shareStatus === 'copied' ? 'Copied!' : 'Copy Text'}
            </button>
          </div>
        </div>

        <p class="text-[11px] text-mute italic pt-2">
          ⚕️ This is a statistical estimate for educational purposes only. It is not a medical diagnosis. Please consult a healthcare professional for personalized cardiovascular advice.
        </p>
      </div>
    </div>
  {/if}
</div>

<style>
  input::-webkit-outer-spin-button,
  input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
</style>
