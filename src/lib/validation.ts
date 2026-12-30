import {
  ALLOWED_CATEGORY_IDS,
  FIELD_LIMITS,
  FIELD_PATTERNS,
  type CandidateFormData,
  type LicenseCategory,
  type UserDefaultsData,
} from '../types.ts';

function sanitizeStr(value: string, maxLen: number): string {
  return value.replace(/\s{2,}/g, ' ').trim().slice(0, maxLen);
}

export function sanitizeCnie(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Za-z0-9\-\s]/g, '')
    .replace(/\s+/g, '')
    .slice(0, FIELD_LIMITS.cnie);
}

export function sanitizePhone(value: string): string {
  return value.replace(/[^0-9+\-\s()]/g, '').slice(0, FIELD_LIMITS.phone);
}

export function sanitizeCandidatePayload(data: CandidateFormData): CandidateFormData {
  const safeCategories: LicenseCategory[] = [];
  for (const cat of data.categories) {
    if (ALLOWED_CATEGORY_IDS.includes(cat) && !safeCategories.includes(cat) && safeCategories.length < 7) {
      safeCategories.push(cat);
    }
  }

  return {
    title: data.title === 'Mme' || data.title === 'Mlle' ? data.title : 'Mr',
    gender: data.gender === 'F' ? 'F' : 'M',
    firstNameFr: sanitizeStr(data.firstNameFr, FIELD_LIMITS.firstNameFr).toUpperCase(),
    lastNameFr: sanitizeStr(data.lastNameFr, FIELD_LIMITS.lastNameFr).toUpperCase(),
    firstNameAr: sanitizeStr(data.firstNameAr, FIELD_LIMITS.firstNameAr),
    lastNameAr: sanitizeStr(data.lastNameAr, FIELD_LIMITS.lastNameAr),
    cnie: sanitizeCnie(data.cnie),
    cnieExpiry: sanitizeStr(data.cnieExpiry, FIELD_LIMITS.cnieExpiry),
    birthDate: sanitizeStr(data.birthDate, FIELD_LIMITS.birthDate),
    birthPlaceFr: sanitizeStr(data.birthPlaceFr, FIELD_LIMITS.birthPlaceFr),
    birthPlaceAr: sanitizeStr(data.birthPlaceAr, FIELD_LIMITS.birthPlaceAr),
    addressFr: sanitizeStr(data.addressFr, FIELD_LIMITS.addressFr),
    addressAr: sanitizeStr(data.addressAr, FIELD_LIMITS.addressAr),
    professionFr: sanitizeStr(data.professionFr, FIELD_LIMITS.professionFr),
    professionAr: sanitizeStr(data.professionAr, FIELD_LIMITS.professionAr),
    phone: sanitizePhone(data.phone),
    drivingLicenseNumber: sanitizeStr(data.drivingLicenseNumber, FIELD_LIMITS.drivingLicenseNumber),
    nationality: sanitizeStr(data.nationality || 'Marocaine', FIELD_LIMITS.nationality),
    requestType: data.requestType === 'extension' ? 'extension' : 'first',
    webReference: sanitizeStr(data.webReference, FIELD_LIMITS.webReference),
    existingLicenseCategory: sanitizeStr(data.existingLicenseCategory, FIELD_LIMITS.existingLicenseCategory),
    existingLicenseDate: sanitizeStr(data.existingLicenseDate, FIELD_LIMITS.existingLicenseDate),
    existingLicensePlace: sanitizeStr(data.existingLicensePlace, FIELD_LIMITS.existingLicensePlace),
    prefecture: sanitizeStr(data.prefecture, FIELD_LIMITS.prefecture),
    orderNumber: sanitizeStr(data.orderNumber, FIELD_LIMITS.orderNumber),
    orderYear: sanitizeStr(data.orderYear, FIELD_LIMITS.orderYear),
    declarationCityFr: sanitizeStr(data.declarationCityFr, FIELD_LIMITS.declarationCityFr),
    declarationCityAr: sanitizeStr(data.declarationCityAr, FIELD_LIMITS.declarationCityAr),
    declarationDate: sanitizeStr(data.declarationDate, FIELD_LIMITS.declarationDate),
    hasDisease: Boolean(data.hasDisease),
    diseases: sanitizeStr(data.diseases, FIELD_LIMITS.diseases),
    doctorName: sanitizeStr(data.doctorName, FIELD_LIMITS.doctorName),
    doctorCity: sanitizeStr(data.doctorCity, FIELD_LIMITS.doctorCity),
    categories: safeCategories,
    aptitudeStatus:
      data.aptitudeStatus === 'without_restrictions' || data.aptitudeStatus === 'with_restrictions'
        ? data.aptitudeStatus
        : 'none',
    restriction1: sanitizeStr(data.restriction1, FIELD_LIMITS.restriction1),
    restriction2: sanitizeStr(data.restriction2, FIELD_LIMITS.restriction2),
    restriction3: sanitizeStr(data.restriction3, FIELD_LIMITS.restriction3),
    weightKg: sanitizeStr(data.weightKg, FIELD_LIMITS.weightKg),
    heightCm: sanitizeStr(data.heightCm, FIELD_LIMITS.heightCm),
    notes: sanitizeStr(data.notes, FIELD_LIMITS.notes),
    status: data.status === 'ready' || data.status === 'printed' ? data.status : 'draft',
  };
}

export function validateCandidateBeforeSave(data: CandidateFormData): string | null {
  const cleaned = sanitizeCandidatePayload(data);
  if (!cleaned.cnie || !FIELD_PATTERNS.cnie.test(cleaned.cnie)) {
    return 'رقم البطاقة الوطنية (CNIE) مطلوب ويجب أن يحتوي على حروف لاتينية وأرقام فقط.';
  }
  if (!cleaned.phone || !FIELD_PATTERNS.phone.test(cleaned.phone)) {
    return 'يرجى إدخال رقم هاتف صحيح للمترشح.';
  }
  if (!cleaned.lastNameFr && !cleaned.firstNameFr && !cleaned.lastNameAr && !cleaned.firstNameAr) {
    return 'يرجى إدخال الاسم الكامل للمترشح (بالعربية أو بالفرنسية).';
  }
  return null;
}

export function sanitizeUserDefaults(data: UserDefaultsData): UserDefaultsData {
  return {
    prefecture: sanitizeStr(data.prefecture, FIELD_LIMITS.prefecture),
    doctorName: sanitizeStr(data.doctorName, FIELD_LIMITS.doctorName),
    doctorCity: sanitizeStr(data.doctorCity, FIELD_LIMITS.doctorCity),
    declarationCityFr: sanitizeStr(data.declarationCityFr, FIELD_LIMITS.declarationCityFr),
    declarationCityAr: sanitizeStr(data.declarationCityAr, FIELD_LIMITS.declarationCityAr),
  };
}

export function formatCategorySummary(categories: LicenseCategory[]): string {
  const map: Record<LicenseCategory, string> = {
    A1_A: 'A1/A',
    B_PRIVE: 'B (privé) / E(B)',
    B_PUBLIC: 'B (public)',
    C: 'C',
    EC: 'E(C)',
    D: 'D',
    ED: 'E(D)',
  };
  return categories.map((c) => map[c]).join(', ');
}
