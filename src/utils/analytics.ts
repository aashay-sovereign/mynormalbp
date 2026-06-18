/**
 * Analytics event hooks for MyNormalBP.
 * These functions are ready to be connected to any analytics provider (GA4, Plausible, etc.)
 */

type AnalyticsEvent = 
  | { name: 'result_generated'; data: { age: number; sex: string; sys: string; dia: string; pulse: string } }
  | { name: 'share_whatsapp'; data: { type: 'result' | 'tool' } }
  | { name: 'copy_result'; data: { sys: string; dia: string; pulse: string } }
  | { name: 'download_card'; data: { sys: string; dia: string; pulse: string } }
  | { name: 'share_tool'; data: { platform: string } }
  | { name: 'hospital_click'; data: { hospitalId: string; hospitalName: string } }
  | { name: 'save_reading'; data: { sys: string; dia: string; pulse: string } }
  | { name: 'clear_history'; data: {} };

export function trackEvent(event: AnalyticsEvent) {
  if (typeof window === 'undefined') return;

  // Connection point for GA4 or other providers
  if ((window as any).gtag) {
    try {
      (window as any).gtag('event', event.name, event.data);
    } catch (e) {
      // Fail silently in production analytics
    }
  }
  
  // Custom event for internal use if needed
  try {
    if (typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mynormalbp:analytics', { detail: event }));
    }
  } catch (e) {
    // Fail silently
  }
}

export const analytics = {
  trackResultGenerated: (data: { age: number; sex: string; sys: string; dia: string; pulse: string }) => 
    trackEvent({ name: 'result_generated', data }),
    
  trackShareWhatsApp: (type: 'result' | 'tool') => 
    trackEvent({ name: 'share_whatsapp', data: { type } }),
    
  trackCopyResult: (data: { sys: string; dia: string; pulse: string }) => 
    trackEvent({ name: 'copy_result', data }),
    
  trackDownloadCard: (data: { sys: string; dia: string; pulse: string }) => 
    trackEvent({ name: 'download_card', data }),
    
  trackShareTool: (platform: string) => 
    trackEvent({ name: 'share_tool', data: { platform } }),
    
  trackHospitalClick: (hospitalId: string, hospitalName: string) => 
    trackEvent({ name: 'hospital_click', data: { hospitalId, hospitalName } }),

  trackSaveReading: (data: { sys: string; dia: string; pulse: string }) =>
    trackEvent({ name: 'save_reading', data }),

  trackClearHistory: () =>
    trackEvent({ name: 'clear_history', data: {} })
};
