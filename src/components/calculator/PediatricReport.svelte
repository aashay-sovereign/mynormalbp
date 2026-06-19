<script lang="ts">
  /**
   * PediatricReport.svelte
   * 
   * "Parent's Peace of Mind" Report
   * Generates a clean, printable/downloadable report card showing
   * a child's expected BP + pulse ranges in context of AAP 2017 data.
   */

  let {
    ageValue,
    ageUnit,
    sex,
    systolicRange,
    diastolicRange,
    pulseRange,
    reliability,
    source,
    method,
    ageGroup
  } = $props<{
    ageValue: number;
    ageUnit: string;
    sex: string;
    systolicRange: [number, number];
    diastolicRange: [number, number];
    pulseRange: [number, number];
    reliability: string;
    source: string;
    method: string;
    ageGroup: string;
  }>();

  let reportElement = $state<HTMLElement | null>(null);
  let downloadStatus = $state<'idle' | 'loading'>('idle');
  let expanded = $state(false);

  const dateStr = typeof window !== 'undefined' ? new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

  async function downloadReport() {
    if (!reportElement || downloadStatus === 'loading' || typeof window === 'undefined') return;
    downloadStatus = 'loading';
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(reportElement, {
        pixelRatio: 3,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `pediatric-bp-report-${dateStr.replace(/[^a-zA-Z0-9]/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Report download failed:', err);
    } finally {
      setTimeout(() => { downloadStatus = 'idle'; }, 500);
    }
  }

  function printReport() {
    if (typeof window === 'undefined') return;
    window.print();
  }
</script>

<!-- Trigger Button -->
{#if !expanded}
  <div class="pt-6 border-t border-hairline">
    <button
      onclick={() => expanded = true}
      class="w-full flex items-center justify-between p-5 bg-gradient-to-r from-violet/5 to-cyan/5 rounded-lg border border-primary/20 hover:border-primary/40 transition-all group"
    >
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        </div>
        <div class="text-left">
          <p class="text-[14px] font-bold text-ink">Generate Pediatrician Report</p>
          <p class="text-[11px] text-mute">Download a clean summary to bring to your child's doctor visit</p>
        </div>
      </div>
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-mute group-hover:text-primary transition-colors"><polyline points="9 18 15 12 9 6"/></svg>
    </button>
  </div>
{/if}

<!-- Expanded Report -->
{#if expanded}
  <div class="pt-6 border-t border-hairline space-y-4">
    <!-- The Downloadable Report Card -->
    <div
      bind:this={reportElement}
      class="bg-white border border-hairline rounded-xl shadow-sm overflow-hidden print:shadow-none print:border-none"
    >
      <!-- Report Header -->
      <div class="bg-ink text-white p-6 relative overflow-hidden">
        <div class="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-primary/30 to-transparent rounded-full blur-2xl -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
        <div class="relative z-10">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white/60"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              <span class="text-[14px] font-bold">MyNormalBP</span>
            </div>
            <span class="text-[10px] text-white/50 font-mono uppercase tracking-wider">Pediatric Health Report</span>
          </div>
          <h3 class="text-[20px] font-extrabold tracking-tight">Cardiovascular Reference Report</h3>
          <p class="text-[12px] text-white/60 mt-1">Prepared on {dateStr}</p>
        </div>
      </div>

      <!-- Patient Profile -->
      <div class="p-6 space-y-6">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="space-y-0.5">
            <p class="text-[10px] font-bold text-mute uppercase tracking-wider">Age</p>
            <p class="text-[16px] font-bold text-ink">{ageValue} <span class="text-[12px] font-normal text-body">{ageUnit}</span></p>
          </div>
          <div class="space-y-0.5">
            <p class="text-[10px] font-bold text-mute uppercase tracking-wider">Sex</p>
            <p class="text-[16px] font-bold text-ink capitalize">{sex}</p>
          </div>
          <div class="space-y-0.5">
            <p class="text-[10px] font-bold text-mute uppercase tracking-wider">Age Group</p>
            <p class="text-[16px] font-bold text-ink">{ageGroup}</p>
          </div>
          <div class="space-y-0.5">
            <p class="text-[10px] font-bold text-mute uppercase tracking-wider">Reliability</p>
            <div class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full {reliability === 'Very Reliable' ? 'bg-blue-500' : 'bg-amber-500'}"></span>
              <p class="text-[14px] font-bold text-ink">{reliability}</p>
            </div>
          </div>
        </div>

        <hr class="border-hairline" />

        <!-- Reference Ranges -->
        <div>
          <h4 class="text-[11px] font-bold text-mute uppercase tracking-wider mb-4">Expected Normal Ranges</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="p-4 bg-canvas-soft rounded-lg border border-hairline">
              <p class="text-[11px] font-semibold text-body mb-1">Blood Pressure (SBP/DBP)</p>
              <p class="text-2xl font-extrabold text-ink tabular-nums">{systolicRange[0]}–{systolicRange[1]} <span class="text-sm font-normal text-body">/ {diastolicRange[0]}–{diastolicRange[1]}</span></p>
              <p class="text-[10px] text-mute mt-1">mmHg</p>
            </div>
            <div class="p-4 bg-canvas-soft rounded-lg border border-hairline">
              <p class="text-[11px] font-semibold text-body mb-1">Resting Pulse Rate</p>
              <p class="text-2xl font-extrabold text-ink tabular-nums">{pulseRange[0]}–{pulseRange[1]}</p>
              <p class="text-[10px] text-mute mt-1">BPM</p>
            </div>
          </div>
        </div>

        <hr class="border-hairline" />

        <!-- Methodology -->
        <div class="space-y-2">
          <h4 class="text-[11px] font-bold text-mute uppercase tracking-wider">Data Source & Methodology</h4>
          <p class="text-[12px] text-body leading-relaxed">
            <strong>Method:</strong> {method}
          </p>
          <p class="text-[12px] text-body leading-relaxed">
            <strong>Source:</strong> {source}
          </p>
        </div>

        <!-- Important Notice -->
        <div class="p-4 bg-amber-50 rounded-lg border border-amber-200">
          <p class="text-[11px] text-amber-900 leading-relaxed">
            <strong>Important:</strong> These ranges represent population-level statistical estimates and are meant for educational context only. They do not constitute a medical diagnosis. Please share this report with your child's pediatrician for professional interpretation.
          </p>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between pt-2">
          <p class="text-[10px] text-mute">Generated by <strong>mynormalbp.com</strong></p>
          <p class="text-[10px] text-mute italic">For educational purposes only</p>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="grid grid-cols-2 gap-2 print:hidden">
      <button
        onclick={downloadReport}
        disabled={downloadStatus === 'loading'}
        class="h-11 bg-ink text-white rounded-full font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-ink/90 active:scale-[0.98] transition-all shadow-md disabled:opacity-70"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        {downloadStatus === 'loading' ? 'Generating...' : 'Download Report'}
      </button>
      <button
        onclick={() => expanded = false}
        class="h-11 bg-white text-ink border border-hairline rounded-full font-bold text-[13px] flex items-center justify-center gap-2 hover:border-hairline-strong active:scale-[0.98] transition-all"
      >
        Close
      </button>
    </div>
  </div>
{/if}
