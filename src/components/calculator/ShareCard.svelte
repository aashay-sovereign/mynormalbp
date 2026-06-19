<script lang="ts">
  import { analytics } from '../../utils/analytics';

  let { sys, dia, pulse, date, ranking } = $props<{ 
    sys: string; 
    dia: string; 
    pulse: string; 
    date: string;
    ranking?: string;
  }>();

  let cardElement = $state<HTMLElement | null>(null);
  let copyStatus = $state<'idle' | 'success'>('idle');
  let downloadStatus = $state<'idle' | 'loading'>('idle');

  async function downloadImage() {
    if (!cardElement || downloadStatus === 'loading' || typeof window === 'undefined') return;
    
    downloadStatus = 'loading';
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(cardElement, {
        pixelRatio: 3, // High res for IG stories
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
          margin: '0',
        }
      });
      
      const link = document.createElement('a');
      link.download = `mynormalbp-profile-${date.replace(/\//g, '-')}.png`;
      link.href = dataUrl;
      link.click();
      
      analytics.trackDownloadCard({ sys, dia, pulse });
    } catch (err) {
      console.error('Failed to download image:', err);
    } finally {
      setTimeout(() => { downloadStatus = 'idle'; }, 500);
    }
  }

  function shareWhatsApp() {
    if (typeof window === 'undefined') return;

    let text = `I checked my cardiovascular health potential.\n\nBlood Pressure:\n${sys} / ${dia} mmHg\n\nPulse:\n${pulse} BPM\n`;
    if (ranking) {
      text += `\nProfile: ${ranking}\n`;
    }
    text += `\nCheck yours at:\nhttps://mynormalbp.com`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    analytics.trackShareWhatsApp('result');
  }

  async function copyResult() {
    if (copyStatus === 'success' || typeof navigator === 'undefined' || !navigator.clipboard) return;
    
    let text = `My normal BP and pulse range at mynormalbp.com\n\nBlood Pressure: ${sys} / ${dia} mmHg\nPulse: ${pulse} BPM\nDate: ${date}`;
    if (ranking) {
        text += `\nProfile: ${ranking}`;
    }

    try {
      await navigator.clipboard.writeText(text);
      copyStatus = 'success';
      analytics.trackCopyResult({ sys, dia, pulse });
      setTimeout(() => { copyStatus = 'idle'; }, 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  }
</script>

<div class="space-y-4 max-w-sm mx-auto">
  <!-- The Printable/Downloadable Card Area -->
  <div 
    bind:this={cardElement} 
    class="relative bg-ink overflow-hidden rounded-[20px] p-8 shadow-xl text-white isolate aspect-[4/5] flex flex-col justify-between w-full max-w-[340px] mx-auto"
  >
    <!-- Beautiful Mesh Gradient Background -->
    <div class="absolute inset-0 bg-ink z-[-2]"></div>
    <div class="absolute top-0 right-0 w-[150%] h-[150%] bg-gradient-to-bl from-primary/40 via-violet/20 to-transparent blur-3xl rounded-full translate-x-[20%] -translate-y-[20%] z-[-1] opacity-70"></div>
    <div class="absolute bottom-0 left-0 w-[120%] h-[120%] bg-gradient-to-tr from-cyan/30 to-transparent blur-3xl translate-y-[30%] -translate-x-[20%] z-[-1] opacity-70"></div>
    
    <!-- Top Section -->
    <div class="space-y-6">
      <div class="flex justify-between items-start">
        <div class="space-y-1">
          <span class="text-[10px] font-mono uppercase tracking-[0.2em] text-white/60">Cardio Profile</span>
          <p class="text-[10px] font-medium text-white/40">{date || '--/--/----'}</p>
        </div>
        <div class="w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/10">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-white"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
        </div>
      </div>

      {#if ranking}
        <div class="pt-2">
            <span class="inline-block px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-[11px] font-bold tracking-wide text-white shadow-sm">
                {ranking}
            </span>
        </div>
      {/if}
    </div>
    
    <!-- Middle Data Section -->
    <div class="space-y-6">
        <div class="space-y-1 border-l-2 border-white/20 pl-4">
            <p class="text-white/60 text-[12px] font-medium uppercase tracking-wider">Blood Pressure</p>
            <p class="text-4xl font-extrabold text-white tabular-nums tracking-tight">{sys} <span class="text-xl font-bold text-white/50">/ {dia}</span></p>
        </div>

        <div class="space-y-1 border-l-2 border-white/20 pl-4">
            <p class="text-white/60 text-[12px] font-medium uppercase tracking-wider">Resting Pulse</p>
            <p class="text-3xl font-extrabold text-white tabular-nums tracking-tight">{pulse} <span class="text-base font-bold text-white/50">bpm</span></p>
        </div>
    </div>

    <!-- Bottom Branding -->
    <div class="pt-6 border-t border-white/10 flex justify-between items-end">
      <div class="space-y-0.5">
        <p class="text-[14px] font-bold text-white tracking-tight">MyNormalBP</p>
        <p class="text-[10px] text-white/40">Clinical Reference Data</p>
      </div>
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white/30"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
    </div>
  </div>

  <!-- Action Buttons (Not Captured) -->
  <div class="grid grid-cols-1 gap-2 pt-2">
    <button 
      onclick={downloadImage}
      disabled={downloadStatus === 'loading'}
      class="h-12 bg-ink text-white rounded-xl font-bold text-[14px] flex items-center justify-center gap-2 hover:bg-ink/90 active:scale-[0.98] transition-all shadow-md disabled:opacity-70 disabled:active:scale-100"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      {downloadStatus === 'loading' ? 'Generating Card...' : 'Save Profile Image'}
    </button>
    <div class="grid grid-cols-2 gap-2">
      <button 
        onclick={shareWhatsApp}
        class="h-10 bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/20 rounded-xl font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-[#25D366]/20 active:scale-[0.98] transition-all"
      >
        WhatsApp
      </button>
      <button 
        onclick={copyResult}
        class="h-10 bg-canvas-soft text-ink border border-hairline rounded-xl font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-white hover:border-hairline-strong active:scale-[0.98] transition-all"
      >
        {copyStatus === 'success' ? 'Copied!' : 'Copy Data'}
      </button>
    </div>
  </div>
</div>
