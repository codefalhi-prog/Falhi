export type LicenseCategory =
  | 'A1_A'
  | 'B_PRIVE'
  | 'B_PUBLIC'
  | 'C'
  | 'EC'
  | 'D'
  | 'ED';

export type CivilityTitle = 'Mr' | 'Mme' | 'Mlle';
export type GenderCode = 'M' | 'F';
export type AptitudeStatus = 'none' | 'without_restrictions' | 'with_restrictions';
export type DossierStatus = 'draft' | 'ready' | 'printed';
export type RequestType = 'first' | 'extension';

export const ALL_CATEGORIES: { id: LicenseCategory; label: string; shortLabel: string }[] = [
  { id: 'A1_A', label: 'A1/A', shortLabel: 'A1/A' },
  { id: 'B_PRIVE', label: 'B à usage privé / E (B)', shortLabel: 'B خاص' },
  { id: 'B_PUBLIC', label: 'B à usage public', shortLabel: 'B عمومي' },
  { id: 'C', label: 'C', shortLabel: 'C' },
  { id: 'EC', label: 'E (C)', shortLabel: 'E(C)' },
  { id: 'D', label: 'D', shortLabel: 'D' },
  { id: 'ED', label: 'E (D)', shortLabel: 'E(D)' },
];

export const ALLOWED_CATEGORY_IDS: LicenseCategory[] = ALL_CATEGORIES.map((c) => c.id);

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  ownerId: 128,
  firstNameFr: 100,
  lastNameFr: 100,
  firstNameAr: 100,
  lastNameAr: 100,
  cnie: 32,
  cnieExpiry: 32,
  birthDate: 32,
  birthPlaceFr: 150,
  birthPlaceAr: 150,
  addressFr: 300,
  addressAr: 500,
  professionFr: 120,
  professionAr: 120,
  phone: 32,
  drivingLicenseNumber: 50,
  nationality: 60,
  webReference: 60,
  existingLicenseCategory: 20,
  existingLicenseDate: 32,
  existingLicensePlace: 100,
  prefecture: 120,
  orderNumber: 40,
  orderYear: 10,
  declarationCityFr: 100,
  declarationCityAr: 100,
  declarationDate: 32,
  diseases: 800,
  doctorName: 120,
  doctorCity: 100,
  restriction1: 200,
  restriction2: 200,
  restriction3: 200,
  weightKg: 16,
  heightCm: 16,
  notes: 800,
} as const;

export const FIELD_PATTERNS = {
  ownerId: /^[a-zA-Z0-9_\-]+$/,
  cnie: /^[A-Za-z0-9\-\s]+$/,
  phone: /^[0-9+\-\s()]*$/,
} as const;

export interface CandidateFormData {
  title: CivilityTitle;
  gender: GenderCode;
  firstNameFr: string;
  lastNameFr: string;
  firstNameAr: string;
  lastNameAr: string;
  cnie: string;
  cnieExpiry: string;
  birthDate: string;
  birthPlaceFr: string;
  birthPlaceAr: string;
  addressFr: string;
  addressAr: string;
  professionFr: string;
  professionAr: string;
  phone: string;
  drivingLicenseNumber: string;
  nationality: string;
  requestType: RequestType;
  webReference: string;
  existingLicenseCategory: string;
  existingLicenseDate: string;
  existingLicensePlace: string;
  prefecture: string;
  orderNumber: string;
  orderYear: string;
  declarationCityFr: string;
  declarationCityAr: string;
  declarationDate: string;
  hasDisease: boolean;
  diseases: string;
  doctorName: string;
  doctorCity: string;
  categories: LicenseCategory[];
  aptitudeStatus: AptitudeStatus;
  restriction1: string;
  restriction2: string;
  restriction3: string;
  weightKg: string;
  heightCm: string;
  notes: string;
  status: DossierStatus;
}

export interface CandidateRecord extends CandidateFormData {
  id: string;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface UserDefaultsData {
  prefecture: string;
  doctorName: string;
  doctorCity: string;
  declarationCityFr: string;
  declarationCityAr: string;
}

export interface ExtractedCnieResult {
  firstNameFr: string;
  lastNameFr: string;
  firstNameAr: string;
  lastNameAr: string;
  cnie: string;
  cnieExpiry: string;
  gender: 'M' | 'F' | '';
  birthDate: string;
  birthPlaceFr: string;
  birthPlaceAr: string;
  addressFr: string;
  addressAr: string;
  professionFr: string;
  professionAr: string;
  drivingLicenseNumber: string;
  phone: string;
  cityFr: string;
  cityAr: string;
  warnings: string[];
}

export function getTodayFormatted(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return `${dd}/${mm}/${yyyy}`;
}

export function createEmptyCandidate(defaults?: Partial<UserDefaultsData>): CandidateFormData {
  const currentYear = String(new Date().getFullYear());
  return {
    title: 'Mr',
    gender: 'M',
    firstNameFr: '',
    lastNameFr: '',
    firstNameAr: '',
    lastNameAr: '',
    cnie: '',
    cnieExpiry: '',
    birthDate: '',
    birthPlaceFr: '',
    birthPlaceAr: '',
    addressFr: '',
    addressAr: '',
    professionFr: '',
    professionAr: '',
    phone: '',
    drivingLicenseNumber: '',
    nationality: 'Marocaine',
    requestType: 'first',
    webReference: '',
    existingLicenseCategory: '',
    existingLicenseDate: '',
    existingLicensePlace: '',
    prefecture: defaults?.prefecture || '',
    orderNumber: '',
    orderYear: currentYear,
    declarationCityFr: defaults?.declarationCityFr || '',
    declarationCityAr: defaults?.declarationCityAr || '',
    declarationDate: getTodayFormatted(),
    hasDisease: false,
    diseases: '',
    doctorName: defaults?.doctorName || '',
    doctorCity: defaults?.doctorCity || '',
    categories: ['B_PRIVE'],
    aptitudeStatus: 'none',
    restriction1: '',
    restriction2: '',
    restriction3: '',
    weightKg: '',
    heightCm: '',
    notes: '',
    status: 'draft',
  };
}
