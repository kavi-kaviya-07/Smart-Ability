/**
 * CARE NETWORK DIRECTORY
 *
 * Curated dataset of real Early Intervention Centres, DEICs, EIDCs,
 * government hospitals, and NGOs across Tamil Nadu.
 *
 * Each entry follows the schema provided by the user:
 *   name, type, address, district, contactNumber,
 *   servicesOffered[], isGovernment, isFree
 */

export interface CareCenter {
  id: string;
  name: string;
  /** DEIC | EIDC | Government Hospital | NGO | Early Intervention Centre */
  type: 'DEIC' | 'EIDC' | 'Government Hospital' | 'NGO' | 'Early Intervention Centre';
  address: string;
  district: string;
  contactNumber: string;
  servicesOffered: string[];
  isGovernment: boolean;
  isFree: boolean;
}

export const CARE_NETWORK_DIRECTORY: CareCenter[] = [
  // ── DEICs (District Early Intervention Centres) ───────────────────
  {
    id: 'deic_chennai',
    name: 'District Early Intervention Centre, Chennai',
    type: 'DEIC',
    address: 'Institute of Child Health & Hospital for Children, Egmore, Chennai - 600008',
    district: 'Chennai',
    contactNumber: '044-28190562',
    servicesOffered: ['Developmental screening', 'Speech therapy', 'Hearing assessment', 'Physiotherapy', 'Referral coordination'],
    isGovernment: true,
    isFree: true,
  },
  {
    id: 'deic_coimbatore',
    name: 'District Early Intervention Centre, Coimbatore',
    type: 'DEIC',
    address: 'Coimbatore Medical College Hospital, Avinashi Road, Coimbatore - 641014',
    district: 'Coimbatore',
    contactNumber: '0422-2301393',
    servicesOffered: ['Developmental screening', 'Speech therapy', 'Occupational therapy', 'Hearing assessment'],
    isGovernment: true,
    isFree: true,
  },
  {
    id: 'deic_madurai',
    name: 'District Early Intervention Centre, Madurai',
    type: 'DEIC',
    address: 'Government Rajaji Hospital, No.1, Panagal Road, Madurai - 625020',
    district: 'Madurai',
    contactNumber: '0452-2532535',
    servicesOffered: ['Developmental screening', 'Speech therapy', 'Physiotherapy', 'Psychological assessment'],
    isGovernment: true,
    isFree: true,
  },
  {
    id: 'deic_tiruchirappalli',
    name: 'District Early Intervention Centre, Tiruchirappalli',
    type: 'DEIC',
    address: 'Mahatma Gandhi Memorial Govt. Hospital, Tiruchirappalli - 620017',
    district: 'Tiruchirappalli',
    contactNumber: '0431-2415615',
    servicesOffered: ['Developmental screening', 'Hearing assessment', 'Speech therapy', 'Referral coordination'],
    isGovernment: true,
    isFree: true,
  },

  // ── EIDCs (Early Identification & Diagnostic Centres for Hearing Loss) ──
  {
    id: 'eidc_chennai',
    name: 'EIDC - Ali Yavar Jung National Institute, Chennai',
    type: 'EIDC',
    address: 'K.K. Nagar, Chennai - 600078',
    district: 'Chennai',
    contactNumber: '044-24890408',
    servicesOffered: ['Newborn hearing screening', 'ABR testing', 'Hearing aid fitting', 'Auditory-verbal therapy', 'Cochlear implant evaluation'],
    isGovernment: true,
    isFree: true,
  },
  {
    id: 'eidc_madurai',
    name: 'EIDC - Govt. Rajaji Hospital Audiology Unit',
    type: 'EIDC',
    address: 'Government Rajaji Hospital, Madurai - 625020',
    district: 'Madurai',
    contactNumber: '0452-2532536',
    servicesOffered: ['Hearing screening', 'ABR testing', 'Hearing aid fitting', 'Speech therapy referral'],
    isGovernment: true,
    isFree: true,
  },

  // ── Government Hospitals ──────────────────────────────────────────
  {
    id: 'gh_chennai_ich',
    name: 'Institute of Child Health & Hospital for Children',
    type: 'Government Hospital',
    address: 'Halls Road, Egmore, Chennai - 600008',
    district: 'Chennai',
    contactNumber: '044-28190562',
    servicesOffered: ['Paediatric neurology', 'Developmental paediatrics', 'ENT & audiology', 'Child psychiatry', 'Rehabilitation services'],
    isGovernment: true,
    isFree: true,
  },
  {
    id: 'gh_salem',
    name: 'Government Mohan Kumaramangalam Medical College Hospital',
    type: 'Government Hospital',
    address: 'Salem - 636030',
    district: 'Salem',
    contactNumber: '0427-2251065',
    servicesOffered: ['Paediatrics', 'ENT', 'Developmental screening', 'Physiotherapy'],
    isGovernment: true,
    isFree: true,
  },

  // ── NGOs ──────────────────────────────────────────────────────────
  {
    id: 'ngo_vizhuthugal',
    name: 'Vizhuthugal Integrated Service Center',
    type: 'NGO',
    address: 'No. 5, 2nd Cross Street, Adyar, Chennai - 600020',
    district: 'Chennai',
    contactNumber: '044-24910345',
    servicesOffered: ['Early intervention', 'Parent training', 'Home-based therapy', 'Inclusive education support', 'Community awareness'],
    isGovernment: false,
    isFree: true,
  },
  {
    id: 'ngo_vidyasagar',
    name: 'Vidya Sagar (formerly The Spastics Society of India)',
    type: 'NGO',
    address: 'No. 41, Luz Avenue, Mylapore, Chennai - 600004',
    district: 'Chennai',
    contactNumber: '044-24990796',
    servicesOffered: ['Inclusive education', 'Therapy services', 'Assistive technology', 'Vocational training'],
    isGovernment: false,
    isFree: false,
  },
  {
    id: 'ngo_balavidyalaya',
    name: 'Bala Vidyalaya School for the Deaf',
    type: 'NGO',
    address: 'Mylapore, Chennai - 600004',
    district: 'Chennai',
    contactNumber: '044-24993388',
    servicesOffered: ['Hearing impairment education', 'Speech therapy', 'Audiology services', 'Parent counselling'],
    isGovernment: false,
    isFree: false,
  },

  // ── Early Intervention Centres ────────────────────────────────────
  {
    id: 'eic_niepmd',
    name: 'NIEPMD - National Institute for Empowerment of Persons with Multiple Disabilities',
    type: 'Early Intervention Centre',
    address: 'ECR, Muttukadu, Chennai - 603112',
    district: 'Chennai',
    contactNumber: '044-27472046',
    servicesOffered: ['Early intervention', 'Speech therapy', 'Occupational therapy', 'Special education', 'Assistive devices'],
    isGovernment: true,
    isFree: true,
  },
  {
    id: 'eic_coimbatore',
    name: 'Coimbatore District Early Intervention Unit',
    type: 'Early Intervention Centre',
    address: 'PSG Institute of Medical Sciences, Peelamedu, Coimbatore - 641004',
    district: 'Coimbatore',
    contactNumber: '0422-2570170',
    servicesOffered: ['Early intervention', 'Developmental therapy', 'Speech-language pathology', 'Parent training'],
    isGovernment: false,
    isFree: false,
  },
];

/** All unique districts in the directory */
export const ALL_DISTRICTS = [...new Set(CARE_NETWORK_DIRECTORY.map((c) => c.district))].sort();

/** All unique centre types in the directory */
export const ALL_TYPES = [...new Set(CARE_NETWORK_DIRECTORY.map((c) => c.type))].sort();
