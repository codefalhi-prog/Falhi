import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { FIELD_LIMITS, type UserDefaultsData } from '../types.ts';

interface SettingsPanelProps {
  defaults: UserDefaultsData;
  onSave: (next: UserDefaultsData) => Promise<void>;
}

const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F6B5C] focus:ring-1 focus:ring-[#0F6B5C] transition-colors';

export function SettingsPanel({ defaults, onSave }: SettingsPanelProps) {
  const [form, setForm] = useState<UserDefaultsData>(defaults);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(defaults);
  }, [defaults]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSave(form);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="bg-white border border-[#E2E6EC] rounded-lg p-5 max-w-2xl space-y-5"
    >
      <div className="border-b border-[#E2E6EC] pb-3">
        <h2 className="text-base font-semibold text-[#0F172A]">الإعدادات الافتراضية للمؤسسة</h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          تُعبّأ هذه القيم تلقائياً لكل مترشح جديد لتسريع تحضير الملفات الطبية.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#334155] mb-1">
            العمالة / الإقليم (Préfecture/Province)
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.prefecture}
            maxLength={FIELD_LIMITS.prefecture}
            onChange={(e) => setForm({ ...form, prefecture: e.target.value })}
            placeholder="Casablanca"
            className={`${inputCls} font-french text-left`}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#334155] mb-1">
            اسم الطبيب المعتمد (Dr)
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.doctorName}
            maxLength={FIELD_LIMITS.doctorName}
            onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
            placeholder="Dr ..."
            className={`${inputCls} font-french text-left`}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#334155] mb-1">
            مدينة الطبيب (بالفرنسية)
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.doctorCity}
            maxLength={FIELD_LIMITS.doctorCity}
            onChange={(e) => setForm({ ...form, doctorCity: e.target.value })}
            placeholder="Casablanca"
            className={`${inputCls} font-french text-left`}
          />
        </div>

        <div className="hidden md:block" />

        <div>
          <label className="block text-xs font-medium text-[#334155] mb-1">
            مدينة التحرير الافتراضية (بالعربية)
          </label>
          <input
            type="text"
            value={form.declarationCityAr}
            maxLength={FIELD_LIMITS.declarationCityAr}
            onChange={(e) => setForm({ ...form, declarationCityAr: e.target.value })}
            placeholder="الدار البيضاء"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#334155] mb-1">
            Fait à (بالفرنسية)
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.declarationCityFr}
            maxLength={FIELD_LIMITS.declarationCityFr}
            onChange={(e) => setForm({ ...form, declarationCityFr: e.target.value })}
            placeholder="Casablanca"
            className={`${inputCls} font-french text-left`}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B] disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          حفظ الإعدادات
        </button>
        {savedNotice && <span className="text-xs font-medium text-[#0F6B5C]">تم الحفظ بنجاح</span>}
      </div>
    </form>
  );
}
