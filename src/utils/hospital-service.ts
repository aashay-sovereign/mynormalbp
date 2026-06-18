import type { Hospital } from './hospital-schema';

/**
 * Configuration for hospital partnerships.
 * Set to true to enable hospital listings.
 */
export const hospitalPartnersEnabled = true;

/**
 * Verified cardiovascular care partners.
 */
export const hospitals: Hospital[] = [
  {
    id: 'h-cleveland-clinic',
    name: 'Cleveland Clinic Heart, Vascular & Thoracic Institute',
    city: 'Cleveland, OH',
    website: 'https://my.clevelandclinic.org/departments/heart',
    phone: '(216) 444-2200',
    logo: '/assets/hospitals/cleveland-clinic.svg', // Assumed path
    featured: true,
    active: true
  },
  {
    id: 'h-mayo-clinic',
    name: 'Mayo Clinic Cardiovascular Research Center',
    city: 'Rochester, MN',
    website: 'https://www.mayoclinic.org/departments-centers/cardiovascular-medicine',
    phone: '(507) 284-2511',
    logo: '/assets/hospitals/mayo-clinic.svg', // Assumed path
    featured: true,
    active: true
  },
  {
    id: 'h-johns-hopkins',
    name: 'Johns Hopkins Heart and Vascular Institute',
    city: 'Baltimore, MD',
    website: 'https://www.hopkinsmedicine.org/heart-vascular-institute',
    phone: '(410) 955-5000',
    logo: '/assets/hospitals/johns-hopkins.svg', // Assumed path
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
  return hospitals
    .filter(h => h.active)
    .sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
}
