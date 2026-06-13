import type { Hospital } from './hospital-schema';

/**
 * Configuration for hospital partnerships.
 * Set to true to enable hospital listings.
 */
export const hospitalPartnersEnabled = false;

/**
 * Mock data for future hospital partners.
 */
export const mockHospitals: Hospital[] = [
  {
    id: 'h1',
    name: 'General Medical Center',
    city: 'San Francisco',
    website: 'https://example.com/gmc',
    phone: '(555) 100-2000',
    logo: '/assets/hospital-logo-placeholder.svg',
    featured: true,
    active: true
  },
  {
    id: 'h2',
    name: 'St. Jude Heart Institute',
    city: 'Oakland',
    website: 'https://example.com/stjude',
    phone: '(555) 300-4000',
    logo: '/assets/hospital-logo-placeholder.svg',
    featured: true,
    active: true
  },
  {
    id: 'h3',
    name: 'Presbyterian Health',
    city: 'San Mateo',
    website: 'https://example.com/presbyterian',
    phone: '(555) 500-6000',
    logo: '/assets/hospital-logo-placeholder.svg',
    featured: false,
    active: true
  }
];

/**
 * Service to fetch hospital partners.
 */
export async function getHospitalPartners(): Promise<Hospital[]> {
  if (!hospitalPartnersEnabled) return [];

  // Return active hospitals, featured first
  return mockHospitals
    .filter(h => h.active)
    .sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
}
