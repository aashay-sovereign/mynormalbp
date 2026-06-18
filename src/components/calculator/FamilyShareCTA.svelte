<script lang="ts">
  import { analytics } from '../../utils/analytics';

  let copyStatus = $state<'idle' | 'success'>('idle');

  function shareToWhatsApp() {
    if (typeof window === 'undefined') return;
    const url = window.location.origin;
    const text = `Check your normal blood pressure and pulse range at ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    analytics.trackShareWhatsApp('tool');
  }

  async function copyLink() {
    if (copyStatus === 'success' || typeof navigator === 'undefined') return;
    
    const url = window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
      copyStatus = 'success';
      analytics.trackShareTool('copy_link');
      setTimeout(() => { copyStatus = 'idle'; }, 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
      // alert('Failed to copy link.'); // Removed alert for SSR safety
    }
  }
</script>

<div class="py-8 border-t border-hairline mt-8 flex flex-col items-center text-center space-y-6">
  <div class="space-y-1">
    <h4 class="text-[18px] font-bold text-ink">Know someone checking their blood pressure?</h4>
    <p class="text-body text-sm">Share this tool with family and friends.</p>
  </div>

  <div class="flex flex-wrap justify-center gap-3">
    <button 
      onclick={shareToWhatsApp}
      class="inline-flex items-center gap-2 px-6 h-10 bg-[#25D366] text-white rounded-full font-medium text-sm hover:opacity-90 active:scale-95 transition-all shadow-sm"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.438 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
      WhatsApp
    </button>
    <button 
      onclick={copyLink}
      class="inline-flex items-center gap-2 px-6 h-10 bg-white border border-hairline text-ink rounded-full font-medium text-sm hover:border-hairline-strong active:scale-95 transition-all shadow-sm"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
      {copyStatus === 'success' ? 'Copied Link' : 'Copy Link'}
    </button>
  </div>
</div>
