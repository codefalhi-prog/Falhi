import { useMemo, useState } from 'react';
import { Download, Edit3, Printer, Search, Trash2, UserPlus } from 'lucide-react';
import { ALL_CATEGORIES, type CandidateRecord, type DossierStatus } from '../types.ts';

interface CandidatesTableProps {
  records: CandidateRecord[];
  isLoading: boolean;
  onEdit: (record: CandidateRecord) => void;
  onPrint: (record: CandidateRecord) => void;
  onDelete: (recordId: string) => void;
  onNewCandidate: () => void;
}

const STATUS_LABEL: Record<DossierStatus, string> = {
  draft: 'مسودة',
  ready: 'جاهز للطباعة',
  printed: 'تمت الطباعة',
};

export function CandidatesTable({
  records,
  isLoading,
  onEdit,
  onPrint,
  onDelete,
  onNewCandidate,
}: CandidatesTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DossierStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    ALL_CATEGORIES.forEach((c) => map.set(c.id, c.shortLabel));
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        rec.firstNameFr,
        rec.lastNameFr,
        rec.firstNameAr,
        rec.lastNameAr,
        rec.cnie,
        rec.phone,
        rec.declarationCityAr,
        rec.declarationCityFr,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [records, searchQuery, statusFilter]);

  function handleExportCsv() {
    const header = [
      'CNIE',
      'الهاتف',
      'الاسم العائلي (AR)',
      'الاسم الشخصي (AR)',
      'Nom (FR)',
      'Prénom (FR)',
      'تاريخ الازدياد',
      'الأصناف',
      'الحالة',
      'التاريخ',
    ];
    const escapeCell = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = filtered.map((r) => [
      r.cnie,
      r.phone,
      r.lastNameAr,
      r.firstNameAr,
      r.lastNameFr,
      r.firstNameFr,
      r.birthDate,
      r.categories.map((c) => categoryMap.get(c) || c).join(' / '),
      STATUS_LABEL[r.status],
      r.declarationDate,
    ]);
    const csvContent =
      '\uFEFF' + [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `candidates-medical-dossiers.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالاسم أو CNIE أو رقم الهاتف..."
              className="w-full pr-9 pl-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#0F6B5C]"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md">
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'draft', label: 'مسودة' },
                { id: 'ready', label: 'جاهز' },
                { id: 'printed', label: 'مطبوع' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              تصدير CSV
            </button>
          )}
          <button
            type="button"
            onClick={onNewCandidate}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B] whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            مترشح جديد
          </button>
        </div>
      </div>

      {/* Table Body */}
      {isLoading ? (
        <div className="p-6 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-[#F1F5F9] rounded animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center space-y-3">
          <div className="text-sm font-semibold text-[#0F172A]">
            {records.length === 0 ? 'لا يوجد مترشحون محفوظون بعد' : 'لا توجد نتائج مطابقة للبحث'}
          </div>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto">
            {records.length === 0
              ? 'ابدأ بتصوير البطاقة الوطنية لمترشح جديد وحفظ رقم هاتفه ليظهر هنا في قاعدة البيانات.'
              : 'جرّب البحث باسم آخر أو رقم البطاقة الوطنية أو مسح عوامل التصفية.'}
          </p>
          {records.length === 0 && (
            <button
              type="button"
              onClick={onNewCandidate}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B]"
            >
              <UserPlus className="w-4 h-4" />
              تسجيل أول مترشح
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead>
              <tr className="border-b border-[#E2E6EC] bg-[#F8FAFC] text-xs font-medium text-[#475569]">
                <th className="py-2.5 px-4 whitespace-nowrap">المترشح</th>
                <th className="py-2.5 px-4 whitespace-nowrap">CNIE</th>
                <th className="py-2.5 px-4 whitespace-nowrap">رقم الهاتف</th>
                <th className="py-2.5 px-4 whitespace-nowrap">الأصناف</th>
                <th className="py-2.5 px-4 whitespace-nowrap">الحالة</th>
                <th className="py-2.5 px-4 whitespace-nowrap">التاريخ</th>
                <th className="py-2.5 px-4 whitespace-nowrap text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC]">
              {filtered.map((rec) => {
                const arName = [rec.lastNameAr, rec.firstNameAr].filter(Boolean).join(' ');
                const frName = [rec.lastNameFr, rec.firstNameFr].filter(Boolean).join(' ');
                const catsText =
                  rec.categories.map((c) => categoryMap.get(c) || c).join(' · ') || '—';

                return (
                  <tr
                    key={rec.id}
                    className="hover:bg-[#F8FAFC] transition-colors h-[48px]"
                  >
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-[#0F172A] leading-tight">
                        {arName || frName || '—'}
                      </div>
                      {arName && frName && (
                        <div className="text-[11px] text-[#64748B] font-french" dir="ltr">
                          {frName}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-xs text-[#0F172A] whitespace-nowrap" dir="ltr">
                      {rec.cnie}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-xs text-[#0F172A] whitespace-nowrap" dir="ltr">
                      {rec.phone || '—'}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-[#475569] whitespace-nowrap">
                      {catsText}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-[#475569] whitespace-nowrap">
                      {STATUS_LABEL[rec.status]}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-xs text-[#64748B] whitespace-nowrap" dir="ltr">
                      {rec.declarationDate || '—'}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap text-left">
                      {confirmDeleteId === rec.id ? (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <span className="text-[#991B1B]">تأكيد الحذف؟</span>
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(rec.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 text-white bg-[#DC2626] rounded hover:bg-[#B91C1C]"
                          >
                            نعم
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-[#475569] border border-[#CBD5E1] rounded bg-white"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(rec)}
                            className="p-1.5 text-[#475569] hover:text-[#0F172A] rounded hover:bg-[#E2E6EC]/60"
                            title="تعديل"
                            aria-label="تعديل"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onPrint(rec)}
                            className="p-1.5 text-[#0F6B5C] hover:text-[#0C574B] rounded hover:bg-[#0F6B5C]/10"
                            title="معاينة وطباعة الملف"
                            aria-label="طباعة"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rec.id)}
                            className="p-1.5 text-[#64748B] hover:text-[#DC2626] rounded hover:bg-[#FEF2F2]"
                            title="حذف"
                            aria-label="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
