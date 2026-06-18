<script lang="ts">
  import { analytics } from '../../utils/analytics';

  let { sys, dia, pulse, date } = $props<{ 
    sys: string; 
    dia: string; 
    pulse: string; 
    date: string 
  }>();

  let cardElement = $state<any>(null);
  let copyStatus = $state<'idle' | 'success'>('idle');
  let downloadStatus = $state<'idle' | 'loading'>('idle');

  async function downloadImage() {
    if (!cardElement || downloadStatus === 'loading' || typeof window === 'undefined') return;
    
    downloadStatus = 'loading';
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(cardElement, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        }
      });
      
      const link = document.createElement('a');
      link.download = `mynormalbp-result-${date.replace(/\//g, '-')}.png`;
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

    const text = `I checked my normal BP and pulse range.

Blood Pressure:
${sys} / ${dia} mmHg

Pulse:
${pulse} BPM

Check yours:
https://mynormalbp.com`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    analytics.trackShareWhatsApp('result');
  }

  async function copyResult() {
    if (copyStatus === 'success' || typeof navigator === 'undefined' || !navigator.clipboard) return;
    
    const text = `I checked my normal BP and pulse range at mynormalbp.com

Blood Pressure: ${sys} / ${dia} mmHg
Pulse: ${pulse} BPM
Date: ${date}`;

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

<div bind:this={cardElement} class="bg-white border border-hairline rounded-lg p-6 shadow-sm space-y-6 max-w-sm mx-auto">
  <div class="space-y-4">
    <div class="flex justify-between items-center">
      <span class="text-[10px] font-mono uppercase tracking-[0.2em] text-mute">Result Card</span>
      <span class="text-[10px] font-medium text-mute">{date || '--/--/----'}</span>
    </div>
    
    <div class="space-y-1">
      <p class="text-mute text-[12px] font-medium">Blood Pressure</p>
      <p class="text-3xl font-bold text-ink tabular-nums">{sys} / {dia} <span class="text-sm font-normal text-body">mmHg</span></p>
    </div>

    <div class="space-y-1">
      <p class="text-mute text-[12px] font-medium">Pulse</p>
      <p class="text-2xl font-bold text-ink tabular-nums">{pulse} <span class="text-sm font-normal text-body">BPM</span></p>
    </div>

    <div class="pt-2 border-t border-hairline border-dashed">
      <p class="text-[11px] font-bold text-primary">mynormalbp.com</p>
    </div>
  </div>

  <div class="grid grid-cols-1 gap-2 print:hidden">
    <button 
      onclick={shareWhatsApp}
      class="w-full h-10 bg-[#25D366] text-white rounded-full font-medium text-[13px] flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-sm"
    >
      Share to WhatsApp
    </button>
    <div class="grid grid-cols-2 gap-2">
      <button 
        onclick={downloadImage}
        disabled={downloadStatus === 'loading'}
        class="h-10 border border-hairline text-ink rounded-full font-medium text-[13px] flex items-center justify-center gap-2 hover:border-hairline-strong active:scale-95 transition-all shadow-sm disabled:opacity-50"
      >
        {downloadStatus === 'loading' ? 'Generating...' : 'Download PNG'}
      </button>
      <button 
        onclick={copyResult}
        class="h-10 border border-hairline text-ink rounded-full font-medium text-[13px] flex items-center justify-center gap-2 hover:border-hairline-strong active:scale-95 transition-all shadow-sm"
      >
        {copyStatus === 'success' ? 'Copied' : 'Copy Result'}
      </button>
    </div>
  </div>
</div>
