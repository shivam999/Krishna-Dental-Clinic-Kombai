import signboardBanner from '../assets/krishna-dental-logo.svg';
import advancedMicroestheticsImg from '../assets/certificates/advanced-microesthetics.webp';
import aiimsSleepApneaImg from '../assets/certificates/aiims-sleep-apnea-cme.webp';
import bioclearConceptImg from '../assets/certificates/bioclear-concept.webp';
import bredentFastFixedImg from '../assets/certificates/bredent-fast-fixed.webp';
import idaLifeMembershipImg from '../assets/certificates/ida-life-membership.webp';
import indirectBondedRestorationsImg from '../assets/certificates/indirect-bonded-restorations.webp';
import modernEndodonticsImg from '../assets/certificates/modern-endodontics.webp';
import occlusionEverydayDentistryImg from '../assets/certificates/occlusion-everyday-dentistry.webp';
import treatRetreatProtocolsImg from '../assets/certificates/treat-retreat-clinical-protocols.webp';
import visionPosterImg from '../assets/images/vision_trusted_care_1796659615150.webp';
import doctorPortraitImg from '../assets/images/dr_sarvan_portrait_1796551883178.webp';
import doctorHeroTealImg from '../assets/images/dr_sarvan_hero_teal_1796552787942.webp';
import doctorTreatingPatientImg from '../assets/images/dr_sarvan_treating_patient_1796559222705.webp';
import doctorCompassionPatientsImg from '../assets/images/dr_sarvan_talking_patients_1796559828132.webp';
import doctorSculptingLabImg from '../assets/images/dr_sarvan_sculpting_lab_1796560149650.webp';
import doctorReadyToServeImg from '../assets/images/dr_sarvan_pockets_ready_1796560571087.webp';
import equipmentOperatoryImg from '../assets/images/equipment_operatory_suite.webp';
import equipmentOperatory1200Img from '../assets/images/equipment_operatory_suite-1200.webp';
import equipmentOperatory760Img from '../assets/images/equipment_operatory_suite-760.webp';
import equipmentDentalModelImg from '../assets/images/equipment_dental_model.webp';
import equipmentDentalModel1200Img from '../assets/images/equipment_dental_model-1200.webp';
import equipmentDentalModel760Img from '../assets/images/equipment_dental_model-760.webp';

export type PageRoute =
  | 'home'
  | 'treatments'
  | 'awards'
  | 'vision'
  | 'shoutout'
  | 'booking'
  | 'desk';

export type AwardCategory = 'all' | 'clinical' | 'accreditation';
export type ShoutOutCategory = 'all' | 'pain-relief' | 'preventive' | 'restorative';

export interface BookingRequest {
  id: string;
  createdAt: string;
  patientName: string;
  patientAge?: string;
  patientGender?: string;
  patientPhone: string;
  patientCity?: string;
  patientState?: string;
  visitReason: string;
  visitDate: string;
  timeSlot: string;
  notes: string;
}

export interface HomepageTreatmentItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  durationOrVisits: string;
  actionLabel: string;
  targetPage: PageRoute;
  bookingReason: string;
}

export interface AwardItem {
  id: string;
  category: Exclude<AwardCategory, 'all'>;
  categoryLabel: string;
  title: string;
  organization: string;
  year: string;
  location: string;
  description: string;
  citation: string;
  recipient: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
}

export interface ClinicCredential {
  label: string;
  title: string;
  detail: string;
}

export interface ShoutOutItem {
  id: string;
  authorName: string;
  location: string;
  category: Exclude<ShoutOutCategory, 'all'>;
  treatment: string;
  rating: number;
  message: string;
  dateLabel: string;
  appreciations: number;
  /**
   * True only when clinic staff have confirmed the visit.
   * Seeded entries and newly posted entries are unverified, so the UI must not
   * present them as verified patient reviews.
   */
  verified?: boolean;
}

export const PATIENT_GENDERS: string[] = ['Male', 'Female', 'Other', 'Prefer not to say'];

export const INDIAN_STATES: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const CLINIC_IMAGES = {
  logo: '/assets/clinic-logo-light.webp',
  logoPdf: '/assets/clinic-logo-light.jpg',
  logoLight: '/assets/clinic-logo-light.webp',
  logoDark: '/assets/clinic-logo-dark.webp',
  doctorPortrait: doctorPortraitImg,
  doctorHeroTeal: doctorHeroTealImg,
  doctorTreatingPatient: doctorTreatingPatientImg,
  doctorCompassionPatients: doctorCompassionPatientsImg,
  doctorSculptingLab: doctorSculptingLabImg,
  doctorReadyToServe: doctorReadyToServeImg,
  visionPoster: visionPosterImg,
  signboardBanner,
} as const;

export const CLINIC_INFO = {
  brandShort: 'Krishna Dental',
  clinicName: 'Krishna Dental Clinic',
  doctorName: 'Dr. Saravan Kumar Vemula',
  doctorFull: 'Dr. Saravan Kumar Vemula, BDS',
  doctorRole: 'BDS · Lead General Dentist and Bio Clear Specialist',
  doctorExperience: '10+ years',
  patientsTreated: 'Approximately 22,000',
  dentalEducation: 'BDS · Narayana Dental College and Hospital, Nellore',
  doctorBio:
    'Dr. Saravan Kumar Vemula is a BDS-qualified Lead General Dentist and Bio Clear Specialist with a decade of experience in treating dental conditions and performing dental procedures. He completed his Bachelor of Dental Surgery at Narayana Dental College and Hospital, Nellore, and has treated approximately 22,000 patients to date.',
  locationShort: 'Chilakaluripet, AP',
  locationRegion: 'Chilakaluripet · Palnadu 522616',
  address:
    'Opposite Sri Venkateswara Arya Vysya Kalyana Mandapam, Chilakaluripet, Andhra Pradesh 522616',
  phoneDisplay: '099486 04141',
  phoneHref: 'tel:+919948604141',
  alternatePhoneDisplay: '93939 88929',
  alternatePhoneHref: 'tel:+919393988929',
  whatsappHref:
    'https://wa.me/919948604141?text=Hello%20Krishna%20Dental%20Clinic%2C%20I%20would%20like%20to%20book%20an%20appointment.',
  hoursWeekday: '9:00 AM – 8:00 PM',
  hoursSunday: '10:30 AM – 3:00 PM',
  consultationFee: '₹300',
  mapsUrl:
    'https://maps.google.com/?q=Opposite+Sri+Venkateswara+Arya+Vysya+Kalyana+Mandapam+Chilakaluripet+522616',
} as const;

export interface SocialLink {
  id: 'facebook' | 'instagram' | 'youtube';
  label: string;
  url: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/people/Krishna-Dental-Clinic/61592190778105/',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/krishnadentalclinic91/',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    url: 'https://www.youtube.com/@KrishnaDentalClinic-CPT',
  },
];

export function isValidHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export function getValidSocialLinks(links: SocialLink[] = SOCIAL_LINKS): SocialLink[] {
  return links.filter((link) => isValidHttpsUrl(link.url));
}

export const OTHER_VISIT_REASON = 'Others';

export const VISIT_REASONS: string[] = [
  'General Checkup & Cleaning',
  'Toothache / Root Canal Consultation',
  'Crowns, Bridges, or Dentures',
  'Tooth Extraction / Wisdom Tooth',
  'Dental Implants Consultation',
  'Braces & Aligners',
  'Teeth Whitening & Veneers',
  'Bioclear treatment consultation',
  'Biomimetic dentistry consultation',
  'Bredent dental implant consultation',
  'Full mouth rehabilitation',
  'Laser dentistry consultation',
  'TMD / jaw joint treatment',
  'Deprogrammers / sports splints',
  'Orthodontics (MBT / self-ligating / PITS)',
  'Myofunctional appliances',
  'Invisalign / clear aligner treatment',
  'Periodontal flap surgery',
  OTHER_VISIT_REASON,
];

export const HEADER_QUICK_REASONS: { label: string; bookingReason: string }[] = [
  { label: 'General Checkup & Cleaning', bookingReason: 'General Checkup & Cleaning' },
  { label: 'Root Canal / Toothache', bookingReason: 'Toothache / Root Canal Consultation' },
  { label: 'Crowns & Implants', bookingReason: 'Crowns, Bridges, or Dentures' },
];

export const HOMEPAGE_TREATMENTS: HomepageTreatmentItem[] = [
  {
    id: 'home-checkup-scaling',
    title: 'Checkup & scaling',
    subtitle: 'Preventive cleaning',
    description: 'Ultrasonic plaque removal, gentle polishing, and full oral exam.',
    durationOrVisits: '30 min visit',
    actionLabel: 'Schedule',
    targetPage: 'booking',
    bookingReason: 'General Checkup & Cleaning',
  },
  {
    id: 'home-root-canal',
    title: 'Root canal treatment',
    subtitle: 'Pain relief',
    description: 'Rotary endodontic care under local anesthesia in one or two sittings.',
    durationOrVisits: '45–60 min visit',
    actionLabel: 'Schedule',
    targetPage: 'booking',
    bookingReason: 'Toothache / Root Canal Consultation',
  },
  {
    id: 'home-crowns-bridges',
    title: 'Ceramic crowns & bridges',
    subtitle: 'Restorative',
    description: 'Natural-shade zirconia and PFM crowns custom-fitted for lasting protection.',
    durationOrVisits: '2 visits',
    actionLabel: 'Schedule',
    targetPage: 'booking',
    bookingReason: 'Crowns, Bridges, or Dentures',
  },
  {
    id: 'home-fillings',
    title: 'Tooth-colored fillings',
    subtitle: 'Cavity repair',
    description: 'Mercury-free composite fillings matched to your natural enamel shade.',
    durationOrVisits: '30 min visit',
    actionLabel: 'Schedule',
    targetPage: 'booking',
    bookingReason: 'General Checkup & Cleaning',
  },
  {
    id: 'home-extractions',
    title: 'Extractions & wisdom teeth',
    subtitle: 'Surgical care',
    description: 'Atraumatic extractions and wisdom tooth removal with guided recovery.',
    durationOrVisits: 'Same-day urgent care',
    actionLabel: 'Schedule',
    targetPage: 'booking',
    bookingReason: 'Tooth Extraction / Wisdom Tooth',
  },
  {
    id: 'home-implants-dentures',
    title: 'Dental implants & dentures',
    subtitle: 'Tooth replacement',
    description: 'Custom dentures and biocompatible titanium implants for lasting comfort.',
    durationOrVisits: 'Consultation required',
    actionLabel: 'Schedule',
    targetPage: 'booking',
    bookingReason: 'Dental Implants Consultation',
  },
];

export const CLINIC_AWARDS: AwardItem[] = [
  {
    id: 'advanced-microesthetics-2025',
    category: 'clinical',
    categoryLabel: 'Advanced training',
    title: 'Advanced Microesthetics Masterclass',
    organization: 'Esthetrix Training Academy, Hyderabad',
    year: '2025',
    location: 'Hyderabad',
    description:
      'Completed a two-day masterclass in Advanced Microesthetics on 22–23 November 2025, led by Dr. Jose Thomas.',
    citation:
      'Certificate of participation in the two-day Advanced Microesthetics masterclass, held at Esthetrix Training Academy, Hyderabad, on 22–23 November 2025.',
    recipient: 'Dr. Saravan Kumar Vemula',
    image: advancedMicroestheticsImg,
    imageWidth: 406,
    imageHeight: 277,
  },
  {
    id: 'bredent-fast-fixed-2025',
    category: 'clinical',
    categoryLabel: 'Implant training',
    title: 'Bredent Fast & Fixed Protocol',
    organization: 'Bredent',
    year: '2025',
    location: 'Hyderabad',
    description:
      'Completed two days of intensive training and hands-on sessions covering surgical and restorative aspects, from diagnosis to immediate loading with the Fast & Fixed protocol, on 7–8 November 2025.',
    citation:
      'Certificate of accomplishment for the Bredent Fast & Fixed protocol training, 7–8 November 2025, Hyderabad.',
    recipient: 'Dr. Saravan Kumar Vemula',
    image: bredentFastFixedImg,
    imageWidth: 440,
    imageHeight: 277,
  },
  {
    id: 'bioclear-concept-2025',
    category: 'clinical',
    categoryLabel: 'Restorative dentistry',
    title: 'The Bioclear Concept Masterclass',
    organization: 'Bioclear · Dr. Pratiek Gupta',
    year: '2025',
    location: 'India',
    description:
      'Attended a three-day masterclass on the Bioclear Concept from 28–30 August 2025, conducted by Dr. Pratiek Gupta.',
    citation:
      'Certificate recognising participation in the three-day Bioclear Concept masterclass, 28–30 August 2025. The supplied collage contains this certificate twice; it is listed once.',
    recipient: 'Dr. Saravan Kumar Vemula',
    image: bioclearConceptImg,
    imageWidth: 394,
    imageHeight: 277,
  },
  {
    id: 'aiims-sleep-apnea-cme-2025',
    category: 'clinical',
    categoryLabel: 'CME participation',
    title: 'CME & Workshop on Obstructive Sleep Apnea',
    organization: 'AIIMS Mangalagiri · Department of Dentistry',
    year: '2025',
    location: 'Mangalagiri, Andhra Pradesh',
    description:
      'Participated in the interdisciplinary CME and workshop on Obstructive Sleep Apnea, organised on 22 March 2025 in collaboration with the listed medical departments and endorsed by the Indian Society of Pedodontics & Preventive Dentistry.',
    citation:
      'Certificate of participation in the “CME & Workshop on Obstructive Sleep Apnea: An Interdisciplinary conundrum”, 22 March 2025, AIIMS Mangalagiri.',
    recipient: 'Dr. Saravan Kumar Vemula',
    image: aiimsSleepApneaImg,
    imageWidth: 440,
    imageHeight: 278,
  },
  {
    id: 'treat-retreat-protocols-2023',
    category: 'clinical',
    categoryLabel: 'Clinical protocols',
    title: 'Treat & Re-Treat: Clinical Protocols',
    organization: 'Dentsply Sirona',
    year: '2023',
    location: 'Vijayawada, Andhra Pradesh',
    description:
      'Completed hands-on training in Treat & Re-Treat clinical protocols under the guidance of Dr. Narasimhan Bhardwaj on 26 March 2023.',
    citation:
      'Certificate of participation in Treat & Re-Treat: Clinical Protocols, Vijayawada, 26 March 2023.',
    recipient: 'Dr. Saravan Kumar Vemula',
    image: treatRetreatProtocolsImg,
    imageWidth: 394,
    imageHeight: 278,
  },
  {
    id: 'indirect-bonded-restorations-2025',
    category: 'clinical',
    categoryLabel: 'Restorative dentistry',
    title: 'Indirect-Bonded Restorations · One-to-One Masterclass',
    organization: 'Dr. Vasanth Dental Academy & Esthetrix Training Academy',
    year: '2025',
    location: 'Hyderabad',
    description:
      'Attended a three-day hands-on masterclass on indirect restorations, veneers and smile designing on 18–20 September 2025, led by Dr. Pratiek Gupta.',
    citation:
      'Certificate for the Indirect-Bonded Restorations one-to-one masterclass, 18, 19 and 20 September 2025, Hyderabad.',
    recipient: 'Dr. Saravan Kumar Vemula',
    image: indirectBondedRestorationsImg,
    imageWidth: 406,
    imageHeight: 263,
  },
  {
    id: 'occlusion-everyday-dentistry-2026',
    category: 'clinical',
    categoryLabel: 'Continuing dental education',
    title: 'Occlusion in Everyday Dentistry',
    organization: 'Esthetrix Training Academy',
    year: '2026',
    location: 'Not specified',
    description:
      'Completed a Continuing Dental Education hands-on skill enhancement training programme in Occlusion in Everyday Dentistry in March 2026.',
    citation:
      'Certificate for successfully completing the CDE hands-on skill enhancement training programme in Occlusion in Everyday Dentistry, March 2026.',
    recipient: 'Dr. Saravan Kumar Vemula',
    image: occlusionEverydayDentistryImg,
    imageWidth: 386,
    imageHeight: 263,
  },
  {
    id: 'ida-life-membership',
    category: 'accreditation',
    categoryLabel: 'Professional membership',
    title: 'Life Membership',
    organization: 'Indian Dental Association',
    year: 'Not specified',
    location: 'India',
    description:
      'The supplied certificate identifies Dr. Saravan Kumar as an IDA Life Member and Proud Member.',
    citation:
      'Indian Dental Association Life Membership Certificate. No issue date is visible in the supplied image.',
    recipient: 'Dr. Saravan Kumar',
    image: idaLifeMembershipImg,
    imageWidth: 200,
    imageHeight: 263,
  },
  {
    id: 'modern-endodontics-2017',
    category: 'clinical',
    categoryLabel: 'Endodontic training',
    title: 'Comprehensive Course in Modern Endodontics · Module 1',
    organization: 'Rootcanal Foundation',
    year: '2017',
    location: 'Not specified',
    description: 'Completed Module 1 — Essential Endodontics in March 2017.',
    citation:
      'Certificate of appreciation for completing the Comprehensive Course in Modern Endodontics, Module 1 — Essential Endodontics, March 2017.',
    recipient: 'Dr. Vemula Saravan Kumar',
    image: modernEndodonticsImg,
    imageWidth: 238,
    imageHeight: 263,
  },
];

export interface IllustrativeRender {
  /** Largest derivative, also used as the plain `src` fallback. */
  src: string;
  /** Responsive candidates, ordered small to large. */
  srcSet: string;
  /** Intrinsic width of the largest derivative (prevents layout shift). */
  width: number;
  /** Intrinsic height of the largest derivative (prevents layout shift). */
  height: number;
  alt: string;
}

export type IllustrativeRenderKey = 'operatory' | 'dentalModel';

/** Shown with every generated render so it is never read as a clinic photograph. */
export const ILLUSTRATIVE_RENDER_CAPTION =
  'Illustrative render. Not a photograph of Krishna Dental Clinic.';

export const ILLUSTRATIVE_RENDERS: Record<IllustrativeRenderKey, IllustrativeRender> = {
  operatory: {
    src: equipmentOperatoryImg,
    srcSet: `${equipmentOperatory760Img} 760w, ${equipmentOperatory1200Img} 1200w, ${equipmentOperatoryImg} 1672w`,
    width: 1672,
    height: 941,
    alt: 'Illustrative render of a dental operatory with a teal dental chair, overhead operating light, chairside monitor and instrument delivery unit.',
  },
  dentalModel: {
    src: equipmentDentalModelImg,
    srcSet: `${equipmentDentalModel760Img} 760w, ${equipmentDentalModel1200Img} 1200w, ${equipmentDentalModelImg} 1740w`,
    width: 1740,
    height: 904,
    alt: 'Illustrative render of a full-arch dental model mounted in a clear acrylic frame.',
  },
};

export const CLINIC_CREDENTIALS: ClinicCredential[] = [
  // Public credential claims are intentionally withheld until the clinic
  // confirms the exact registration, equipment and protocol details.
];

/**
 * Sample entries written for the site build. They are NOT clinic-verified
 * patient reviews, so every item stays `verified: false` (the default) until
 * clinic staff confirm a visit. The shoutout wall must label them as such.
 */
export const INITIAL_SHOUTOUTS: ShoutOutItem[] = [
  // No sample testimonials are published. Add only genuine, consented,
  // clinic-reviewed patient feedback through an approved moderation process.
];
