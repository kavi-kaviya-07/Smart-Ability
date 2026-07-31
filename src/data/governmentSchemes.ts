/**
 * GOVERNMENT SCHEMES
 *
 * Static content listing real, applicable government schemes for
 * child health and disability support in India.
 */

export interface GovernmentScheme {
  id: string;
  name: string;
  shortName: string;
  description: string;
}

export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'scheme_rbsk',
    name: 'Rashtriya Bal Swasthya Karyakram (RBSK)',
    shortName: 'RBSK',
    description: 'Free health screening for children aged 0-18 covering 30 conditions including developmental delays, hearing loss, and vision defects — with free treatment at District Early Intervention Centres.',
  },
  {
    id: 'scheme_adip',
    name: 'Assistance to Disabled Persons (ADIP) Scheme',
    shortName: 'ADIP',
    description: 'Provides free hearing aids, cochlear implants, and assistive devices to children with disabilities from families below the income threshold.',
  },
  {
    id: 'scheme_niramaya',
    name: 'Niramaya Health Insurance Scheme',
    shortName: 'Niramaya',
    description: 'Affordable health insurance (₹500/year) covering up to ₹1 lakh for persons with disabilities, including therapy, medication, and surgical interventions.',
  },
];
