import { Printer, Save, RotateCcw, ImagePlus, Trash2, Loader2 } from 'lucide-react';
import {
  ALL_CATEGORIES,
  FIELD_LIMITS,
  type CandidateFormData,
  type CivilityTitle,
  type GenderCode,
  type LicenseCategory,
} from '../types.ts';
import { sanitizeCnie, sanitizePhone } from '../lib/validation.ts';

interface CandidateFormProps {
  value: CandidateFormData;
  onChange: (next: CandidateFormData) => void;
  onSave: (printAfter: boolean) => void;
  onReset: () => void;
  isSaving: boolean;
  isEditing: boolean;
  portraitUrl: string | null;
  onPortraitChange: (url: string | null) => void;
  validationError: string | null;
}

const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F6B5C] focus:ring-1 focus:ring-[#0F6B5C] transition-colors';

const labelCls = 'block text-xs font-medium text-[#334155] mb-1';

export function CandidateForm({
  value,
  onChange,
  onSave,
  onReset,
  isSaving,
  isEditing,
  portraitUrl,
  onPortraitChange,
  validationError,
}: CandidateFormProps) {
  function updateField<K extends keyof CandidateFormData>(key: K, val: CandidateFormData[K]) {
    onChange({ ...value, [key]: val });
  }

  function toggleCategory(cat: LicenseCategory) {
    const exists = value.categories.includes(cat);
    const next = exists
      ? value.categories.filter((c) => c !== cat)
      : [...value.categories, cat].slice(0, 7);
    updateField('categories', next);
  }

  function handlePortraitFile(file: File | undefined) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onPortraitChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleGenderChange(gender: GenderCode) {
    let nextTitle: CivilityTitle = value.title;
    if (gender === 'M') nextTitle = 'Mr';
    else if (value.title === 'Mr') nextTitle = 'Mme';
    onChange({ ...value, gender, title: nextTitle });
  }

  return (
    <div className="bg-white border border-[#E2E6EC] rounded-lg p-5 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] pb-4">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            {isEditing ? 'تعديل بيانات المترشح' : 'بيانات المترشح والملف الطبي'}
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            تُعبّأ هذه الحقول تلقائياً عند تصوير البطاقة الوطنية وتملأ الملفات الثلاثة معاً (10 صفحات).
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] px-2.5 py-1.5 rounded-md border border-[#E2E6EC] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          مترشح جديد
        </button>
      </div>

      {/* Priority intake: Phone + CNIE + Categories */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-[#0F172A]">01. رقم الهاتف والبطاقة الوطنية</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>رقم هاتف المترشح *</label>
            <input
              type="tel"
              dir="ltr"
              placeholder="06 12 34 56 78"
              value={value.phone}
              maxLength={FIELD_LIMITS.phone}
              onChange={(e) => updateField('phone', sanitizePhone(e.target.value))}
              className={`${inputCls} font-mono-tabular text-left`}
            />
          </div>

          <div>
            <label className={labelCls}>رقم البطاقة الوطنية (CNIE) *</label>
            <input
              type="text"
              dir="ltr"
              placeholder="AB123456"
              value={value.cnie}
              maxLength={FIELD_LIMITS.cnie}
              onChange={(e) => updateField('cnie', sanitizeCnie(e.target.value))}
              className={`${inputCls} font-mono-tabular text-left uppercase`}
            />
          </div>

          <div>
            <label className={labelCls}>تاريخ انتهاء صلاحية البطاقة</label>
            <input
              type="text"
              dir="ltr"
              placeholder="DD/MM/YYYY"
              value={value.cnieExpiry}
              maxLength={FIELD_LIMITS.cnieExpiry}
              onChange={(e) => updateField('cnieExpiry', e.target.value)}
              className={`${inputCls} font-mono-tabular text-left`}
            />
          </div>
        </div>

        {/* Driving License Categories */}
        <div>
          <span className={labelCls}>صنف رخصة السياقة المطلوب (يُعلّم تلقائياً في الجداول)</span>
          <div className="flex flex-wrap gap-2 mt-1">
            {ALL_CATEGORIES.map((cat) => {
              const active = value.categories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0F6B5C] text-white border-[#0F6B5C]'
                      : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#0F6B5C]'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <hr className="border-[#E2E6EC]" />

      {/* Identity FR & AR */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            02. الهوية الشخصية (عربي وفرنسي)
          </h3>
          <div className="flex items-center gap-3 text-xs">
            <div className="inline-flex border border-[#CBD5E1] rounded-md overflow-hidden">
              {(['Mr', 'Mme', 'Mlle'] as CivilityTitle[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      title: t,
                      gender: t === 'Mr' ? 'M' : 'F',
                    })
                  }
                  className={`px-2.5 py-1 font-french transition-colors ${
                    value.title === t
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-white text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="inline-flex border border-[#CBD5E1] rounded-md overflow-hidden">
              <button
                type="button"
                onClick={() => handleGenderChange('M')}
                className={`px-2.5 py-1 transition-colors ${
                  value.gender === 'M'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                ذكر
              </button>
              <button
                type="button"
                onClick={() => handleGenderChange('F')}
                className={`px-2.5 py-1 transition-colors ${
                  value.gender === 'F'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                أنثى
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>الاسم العائلي (بالعربية)</label>
            <input
              type="text"
              value={value.lastNameAr}
              maxLength={FIELD_LIMITS.lastNameAr}
              onChange={(e) => updateField('lastNameAr', e.target.value)}
              placeholder="مثال: بنعلي"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Nom (بالفرنسية)</label>
            <input
              type="text"
              dir="ltr"
              value={value.lastNameFr}
              maxLength={FIELD_LIMITS.lastNameFr}
              onChange={(e) => updateField('lastNameFr', e.target.value.toUpperCase())}
              placeholder="BENALI"
              className={`${inputCls} font-french text-left uppercase`}
            />
          </div>

          <div>
            <label className={labelCls}>الاسم الشخصي (بالعربية)</label>
            <input
              type="text"
              value={value.firstNameAr}
              maxLength={FIELD_LIMITS.firstNameAr}
              onChange={(e) => updateField('firstNameAr', e.target.value)}
              placeholder="مثال: يوسف"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Prénom (بالفرنسية)</label>
            <input
              type="text"
              dir="ltr"
              value={value.firstNameFr}
              maxLength={FIELD_LIMITS.firstNameFr}
              onChange={(e) => updateField('firstNameFr', e.target.value.toUpperCase())}
              placeholder="YOUSSEF"
              className={`${inputCls} font-french text-left uppercase`}
            />
          </div>

          <div>
            <label className={labelCls}>تاريخ الازدياد (DD/MM/YYYY)</label>
            <input
              type="text"
              dir="ltr"
              placeholder="15/06/1995"
              value={value.birthDate}
              maxLength={FIELD_LIMITS.birthDate}
              onChange={(e) => updateField('birthDate', e.target.value)}
              className={`${inputCls} font-mono-tabular text-left`}
            />
          </div>
          <div>
            <label className={labelCls}>رقم رخصة السياقة القديمة (في حالة التجديد أو الإضافة)</label>
            <input
              type="text"
              dir="ltr"
              value={value.drivingLicenseNumber}
              maxLength={FIELD_LIMITS.drivingLicenseNumber}
              onChange={(e) => updateField('drivingLicenseNumber', e.target.value)}
              placeholder="اختياري"
              className={`${inputCls} font-mono-tabular text-left`}
            />
          </div>

          <div>
            <label className={labelCls}>مكان الازدياد (بالعربية)</label>
            <input
              type="text"
              value={value.birthPlaceAr}
              maxLength={FIELD_LIMITS.birthPlaceAr}
              onChange={(e) => updateField('birthPlaceAr', e.target.value)}
              placeholder="الدار البيضاء"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Lieu de naissance (بالفرنسية)</label>
            <input
              type="text"
              dir="ltr"
              value={value.birthPlaceFr}
              maxLength={FIELD_LIMITS.birthPlaceFr}
              onChange={(e) => updateField('birthPlaceFr', e.target.value)}
              placeholder="Casablanca"
              className={`${inputCls} font-french text-left`}
            />
          </div>

          <div>
            <label className={labelCls}>العنوان الكامل (بالعربية)</label>
            <input
              type="text"
              value={value.addressAr}
              maxLength={FIELD_LIMITS.addressAr}
              onChange={(e) => updateField('addressAr', e.target.value)}
              placeholder="حي ... رقم ... المدينة"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Adresse complète (بالفرنسية)</label>
            <input
              type="text"
              dir="ltr"
              value={value.addressFr}
              maxLength={FIELD_LIMITS.addressFr}
              onChange={(e) => updateField('addressFr', e.target.value)}
              placeholder="Hay ... N° ... Ville"
              className={`${inputCls} font-french text-left`}
            />
          </div>

          <div>
            <label className={labelCls}>المهنة (بالعربية)</label>
            <input
              type="text"
              value={value.professionAr}
              maxLength={FIELD_LIMITS.professionAr}
              onChange={(e) => updateField('professionAr', e.target.value)}
              placeholder="طالب / موظف / سائق..."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Profession (بالفرنسية)</label>
            <input
              type="text"
              dir="ltr"
              value={value.professionFr}
              maxLength={FIELD_LIMITS.professionFr}
              onChange={(e) => updateField('professionFr', e.target.value)}
              placeholder="Etudiant / Employé..."
              className={`${inputCls} font-french text-left`}
            />
          </div>
        </div>
      </section>

      <hr className="border-[#E2E6EC]" />

      {/* Declaration & Medical Certificate details */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-[#0F172A]">
          03. بيانات التصريح بالشرف والشهادة الطبية
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>العمالة / الإقليم (Préfecture/Province)</label>
            <input
              type="text"
              dir="ltr"
              value={value.prefecture}
              maxLength={FIELD_LIMITS.prefecture}
              onChange={(e) => updateField('prefecture', e.target.value)}
              placeholder="Casablanca"
              className={`${inputCls} font-french text-left`}
            />
          </div>
          <div>
            <label className={labelCls}>الرقم الترتيبي (N° ordre)</label>
            <input
              type="text"
              dir="ltr"
              value={value.orderNumber}
              maxLength={FIELD_LIMITS.orderNumber}
              onChange={(e) => updateField('orderNumber', e.target.value)}
              placeholder="142"
              className={`${inputCls} font-mono-tabular text-left`}
            />
          </div>
          <div>
            <label className={labelCls}>السنة (Année)</label>
            <input
              type="text"
              dir="ltr"
              value={value.orderYear}
              maxLength={FIELD_LIMITS.orderYear}
              onChange={(e) => updateField('orderYear', e.target.value)}
              placeholder="2026"
              className={`${inputCls} font-mono-tabular text-left`}
            />
          </div>

          <div>
            <label className={labelCls}>حرر بـ (المدينة بالعربية)</label>
            <input
              type="text"
              value={value.declarationCityAr}
              maxLength={FIELD_LIMITS.declarationCityAr}
              onChange={(e) => updateField('declarationCityAr', e.target.value)}
              placeholder="الدار البيضاء"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Fait à (المدينة بالفرنسية)</label>
            <input
              type="text"
              dir="ltr"
              value={value.declarationCityFr}
              maxLength={FIELD_LIMITS.declarationCityFr}
              onChange={(e) => updateField('declarationCityFr', e.target.value)}
              placeholder="Casablanca"
              className={`${inputCls} font-french text-left`}
            />
          </div>
          <div>
            <label className={labelCls}>تاريخ التصريح والفحص</label>
            <input
              type="text"
              dir="ltr"
              value={value.declarationDate}
              maxLength={FIELD_LIMITS.declarationDate}
              onChange={(e) => updateField('declarationDate', e.target.value)}
              placeholder="DD/MM/YYYY"
              className={`${inputCls} font-mono-tabular text-left`}
            />
          </div>

          <div>
            <label className={labelCls}>اسم الطبيب (Dr)</label>
            <input
              type="text"
              dir="ltr"
              value={value.doctorName}
              maxLength={FIELD_LIMITS.doctorName}
              onChange={(e) => updateField('doctorName', e.target.value)}
              placeholder="اختياري — أو يُترك فارغاً للطبيب"
              className={`${inputCls} font-french text-left`}
            />
          </div>
          <div>
            <label className={labelCls}>مدينة الطبيب</label>
            <input
              type="text"
              dir="ltr"
              value={value.doctorCity}
              maxLength={FIELD_LIMITS.doctorCity}
              onChange={(e) => updateField('doctorCity', e.target.value)}
              placeholder="Casablanca"
              className={`${inputCls} font-french text-left`}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>الوزن (Kg)</label>
              <input
                type="text"
                dir="ltr"
                value={value.weightKg}
                maxLength={FIELD_LIMITS.weightKg}
                onChange={(e) => updateField('weightKg', e.target.value)}
                placeholder="70"
                className={`${inputCls} font-mono-tabular text-left`}
              />
            </div>
            <div>
              <label className={labelCls}>الطول (cm)</label>
              <input
                type="text"
                dir="ltr"
                value={value.heightCm}
                maxLength={FIELD_LIMITS.heightCm}
                onChange={(e) => updateField('heightCm', e.target.value)}
                placeholder="175"
                className={`${inputCls} font-mono-tabular text-left`}
              />
            </div>
          </div>
        </div>

        {/* Disease Declaration */}
        <div className="pt-2 space-y-2">
          <span className={labelCls}>التصريح الصحي (الصفحة 1)</span>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#0F172A] cursor-pointer">
              <input
                type="radio"
                name="hasDisease"
                checked={!value.hasDisease}
                onChange={() => updateField('hasDisease', false)}
                className="accent-[#0F6B5C]"
              />
              لا أعاني من أي مرض
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#0F172A] cursor-pointer">
              <input
                type="radio"
                name="hasDisease"
                checked={value.hasDisease}
                onChange={() => updateField('hasDisease', true)}
                className="accent-[#0F6B5C]"
              />
              أعاني من المرض أو الأمراض التالية
            </label>
          </div>
          {value.hasDisease && (
            <textarea
              rows={2}
              value={value.diseases}
              maxLength={FIELD_LIMITS.diseases}
              onChange={(e) => updateField('diseases', e.target.value)}
              placeholder="اكتب الأمراض المصرح بها..."
              className={inputCls}
            />
          )}
        </div>

        {/* Optional Local Portrait Photo for Page 2 */}
        <div className="pt-2 flex flex-wrap items-center gap-4">
          <div className="w-[56px] h-[70px] border border-[#CBD5E1] rounded bg-[#F8FAFC] flex items-center justify-center overflow-hidden shrink-0">
            {portraitUrl ? (
              <img src={portraitUrl} alt="صورة المترشح" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[10px] text-[#94A3B8]">Photo</span>
            )}
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#334155]">
              صورة شخصية للمترشح في الصفحة 2 (اختياري)
            </div>
            <p className="text-[11px] text-[#64748B]">
              تُعرض للطباعة فقط على جهازك ولا تُرفع إلى قاعدة البيانات.
            </p>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#0F172A] border border-[#CBD5E1] rounded-md bg-white hover:bg-[#F8FAFC] cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                إرفاق صورة
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    handlePortraitFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
              {portraitUrl && (
                <button
                  type="button"
                  onClick={() => onPortraitChange(null)}
                  className="inline-flex items-center gap-1 text-xs text-[#DC2626] hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  إزالة
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <hr className="border-[#E2E6EC]" />

      {/* NARSA Exam & Request Details */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            04. بيانات طلب الامتحان وملف NARSA
          </h3>
          <div className="inline-flex border border-[#CBD5E1] rounded-md overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => updateField('requestType', 'first')}
              className={`px-3 py-1 transition-colors ${
                value.requestType === 'first'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-[#475569] hover:bg-[#F8FAFC]'
              }`}
            >
              أول تسليم (Première délivrance)
            </button>
            <button
              type="button"
              onClick={() => updateField('requestType', 'extension')}
              className={`px-3 py-1 transition-colors ${
                value.requestType === 'extension'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-[#475569] hover:bg-[#F8FAFC]'
              }`}
            >
              تمديد (Extension)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>الجنسية (Nationalité)</label>
            <input
              type="text"
              dir="ltr"
              value={value.nationality}
              maxLength={FIELD_LIMITS.nationality}
              onChange={(e) => updateField('nationality', e.target.value)}
              placeholder="Marocaine"
              className={`${inputCls} font-french text-left`}
            />
          </div>
          <div>
            <label className={labelCls}>المرجع الإلكتروني (Référence Web) — اختياري</label>
            <input
              type="text"
              dir="ltr"
              value={value.webReference}
              maxLength={FIELD_LIMITS.webReference}
              onChange={(e) => updateField('webReference', e.target.value)}
              placeholder="رقم مرجع NARSA عند التوفر"
              className={`${inputCls} font-mono-tabular text-left`}
            />
          </div>
        </div>

        {value.requestType === 'extension' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div>
              <label className={labelCls}>صنف الرخصة الحالية (في حالة التمديد)</label>
              <select
                value={value.existingLicenseCategory}
                onChange={(e) => updateField('existingLicenseCategory', e.target.value)}
                className={`${inputCls} font-french text-left`}
                dir="ltr"
              >
                <option value="">-- اختر الصنف --</option>
                <option value="A1">A1</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
                <option value="E(B)">E(B)</option>
                <option value="E(C)">E(C)</option>
                <option value="E(D)">E(D)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>مكان تسليم الرخصة الحالية</label>
              <input
                type="text"
                dir="ltr"
                value={value.existingLicensePlace}
                maxLength={FIELD_LIMITS.existingLicensePlace}
                onChange={(e) => updateField('existingLicensePlace', e.target.value)}
                placeholder="Casablanca"
                className={`${inputCls} font-french text-left`}
              />
            </div>
            <div>
              <label className={labelCls}>تاريخ تسليم الرخصة الحالية</label>
              <input
                type="text"
                dir="ltr"
                value={value.existingLicenseDate}
                maxLength={FIELD_LIMITS.existingLicenseDate}
                onChange={(e) => updateField('existingLicenseDate', e.target.value)}
                placeholder="DD/MM/YYYY"
                className={`${inputCls} font-mono-tabular text-left`}
              />
            </div>
          </div>
        )}
      </section>

      {validationError && (
        <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
          {validationError}
        </div>
      )}

      {/* Save / Print Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E6EC]">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onSave(false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isEditing ? 'حفظ التعديلات في قاعدة البيانات' : 'حفظ المترشح في قاعدة البيانات'}
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => onSave(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            حفظ وطباعة الملفات الثلاثة (10 صفحات)
          </button>
        </div>

        <span className="text-xs text-[#64748B]">
          الحقول المعلمة بـ * مطلوبة للحفظ
        </span>
      </div>
    </div>
  );
}
