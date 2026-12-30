import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { LogOut, Printer, ArrowRight, FileCheck2, ScanLine, Database, Settings } from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase.ts';
import {
  sanitizeCandidatePayload,
  sanitizeUserDefaults,
  validateCandidateBeforeSave,
} from './lib/validation.ts';
import {
  createEmptyCandidate,
  type CandidateFormData,
  type CandidateRecord,
  type ExtractedCnieResult,
  type UserDefaultsData,
} from './types.ts';
import { DocumentScanner } from './components/DocumentScanner.tsx';
import { CandidateForm } from './components/CandidateForm.tsx';
import { CandidatesTable } from './components/CandidatesTable.tsx';
import { SettingsPanel } from './components/SettingsPanel.tsx';
import { DossierPrintPages, type PrintPageSelection } from './components/DossierPrintPages.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';

type ActiveTab = 'scan' | 'records' | 'preview' | 'settings';

const EMPTY_DEFAULTS: UserDefaultsData = {
  prefecture: '',
  doctorName: '',
  doctorCity: '',
  declarationCityFr: '',
  declarationCityAr: '',
};

function generateDocId(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `cand_${Date.now().toString(36)}_${random}`;
}

function toMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

function AppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('scan');
  const [records, setRecords] = useState<CandidateRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [defaults, setDefaults] = useState<UserDefaultsData>(EMPTY_DEFAULTS);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CandidateFormData>(() => createEmptyCandidate());
  const [portraitUrl, setPortraitUrl] = useState<string | null>(null);
  const [printSelection, setPrintSelection] = useState<PrintPageSelection>('all_10');

  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 3000);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setRecords([]);
      return;
    }

    const uid = user.uid;
    let cancelled = false;

    async function loadInitialData() {
      setLoadingRecords(true);
      try {
        // Load defaults
        const defaultsRef = doc(db, 'userDefaults', uid);
        const defaultsSnap = await getDoc(defaultsRef);
        if (!cancelled && defaultsSnap.exists()) {
          const d = defaultsSnap.data() as Partial<UserDefaultsData>;
          const loadedDefaults: UserDefaultsData = {
            prefecture: d.prefecture || '',
            doctorName: d.doctorName || '',
            doctorCity: d.doctorCity || '',
            declarationCityFr: d.declarationCityFr || '',
            declarationCityAr: d.declarationCityAr || '',
          };
          setDefaults(loadedDefaults);
          setFormData((prev) => {
            if (prev.cnie || prev.firstNameFr || prev.lastNameFr) return prev;
            return createEmptyCandidate(loadedDefaults);
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `userDefaults/${uid}`);
      }

      try {
        // Scoped one-time query bounded with limit(200)
        const q = query(
          collection(db, 'candidates'),
          where('ownerId', '==', uid),
          limit(200),
        );
        const snap = await getDocs(q);
        if (!cancelled) {
          const list: CandidateRecord[] = snap.docs.map((docSnap) => {
            const raw = docSnap.data();
            return {
              id: docSnap.id,
              ownerId: String(raw.ownerId || uid),
              title: raw.title === 'Mme' || raw.title === 'Mlle' ? raw.title : 'Mr',
              gender: raw.gender === 'F' ? 'F' : 'M',
              firstNameFr: String(raw.firstNameFr || ''),
              lastNameFr: String(raw.lastNameFr || ''),
              firstNameAr: String(raw.firstNameAr || ''),
              lastNameAr: String(raw.lastNameAr || ''),
              cnie: String(raw.cnie || ''),
              cnieExpiry: String(raw.cnieExpiry || ''),
              birthDate: String(raw.birthDate || ''),
              birthPlaceFr: String(raw.birthPlaceFr || ''),
              birthPlaceAr: String(raw.birthPlaceAr || ''),
              addressFr: String(raw.addressFr || ''),
              addressAr: String(raw.addressAr || ''),
              professionFr: String(raw.professionFr || ''),
              professionAr: String(raw.professionAr || ''),
              phone: String(raw.phone || ''),
              drivingLicenseNumber: String(raw.drivingLicenseNumber || ''),
              nationality: String(raw.nationality || 'Marocaine'),
              requestType: raw.requestType === 'extension' ? 'extension' : 'first',
              webReference: String(raw.webReference || ''),
              existingLicenseCategory: String(raw.existingLicenseCategory || ''),
              existingLicenseDate: String(raw.existingLicenseDate || ''),
              existingLicensePlace: String(raw.existingLicensePlace || ''),
              prefecture: String(raw.prefecture || ''),
              orderNumber: String(raw.orderNumber || ''),
              orderYear: String(raw.orderYear || ''),
              declarationCityFr: String(raw.declarationCityFr || ''),
              declarationCityAr: String(raw.declarationCityAr || ''),
              declarationDate: String(raw.declarationDate || ''),
              hasDisease: Boolean(raw.hasDisease),
              diseases: String(raw.diseases || ''),
              doctorName: String(raw.doctorName || ''),
              doctorCity: String(raw.doctorCity || ''),
              categories: Array.isArray(raw.categories) ? raw.categories : [],
              aptitudeStatus:
                raw.aptitudeStatus === 'without_restrictions' || raw.aptitudeStatus === 'with_restrictions'
                  ? raw.aptitudeStatus
                  : 'none',
              restriction1: String(raw.restriction1 || ''),
              restriction2: String(raw.restriction2 || ''),
              restriction3: String(raw.restriction3 || ''),
              weightKg: String(raw.weightKg || ''),
              heightCm: String(raw.heightCm || ''),
              notes: String(raw.notes || ''),
              status:
                raw.status === 'ready' || raw.status === 'printed' ? raw.status : 'draft',
              createdAtMs: toMillis(raw.createdAt),
              updatedAtMs: toMillis(raw.updatedAt),
            };
          });
          list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
          setRecords(list);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'candidates');
      } finally {
        if (!cancelled) setLoadingRecords(false);
      }
    }

    void loadInitialData();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  async function handleSignIn() {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Sign in failed:', err);
      setAuthError('تعذر تسجيل الدخول عبر Google. يرجى المحاولة مرة أخرى.');
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    setActiveTab('scan');
    setEditingId(null);
    setFormData(createEmptyCandidate());
    setPortraitUrl(null);
  }

  function handleExtracted(extracted: ExtractedCnieResult) {
    setValidationError(null);
    setFormData((prev) => {
      const nextGender = extracted.gender || prev.gender;
      const nextTitle =
        nextGender === 'M' ? 'Mr' : prev.title === 'Mr' ? 'Mme' : prev.title;
      return {
        ...prev,
        gender: nextGender,
        title: nextTitle,
        firstNameFr: extracted.firstNameFr || prev.firstNameFr,
        lastNameFr: extracted.lastNameFr || prev.lastNameFr,
        firstNameAr: extracted.firstNameAr || prev.firstNameAr,
        lastNameAr: extracted.lastNameAr || prev.lastNameAr,
        cnie: extracted.cnie || prev.cnie,
        cnieExpiry: extracted.cnieExpiry || prev.cnieExpiry,
        birthDate: extracted.birthDate || prev.birthDate,
        birthPlaceFr: extracted.birthPlaceFr || prev.birthPlaceFr,
        birthPlaceAr: extracted.birthPlaceAr || prev.birthPlaceAr,
        addressFr: extracted.addressFr || prev.addressFr,
        addressAr: extracted.addressAr || prev.addressAr,
        professionFr: extracted.professionFr || prev.professionFr,
        professionAr: extracted.professionAr || prev.professionAr,
        drivingLicenseNumber: extracted.drivingLicenseNumber || prev.drivingLicenseNumber,
        phone: extracted.phone || prev.phone,
        declarationCityFr: prev.declarationCityFr || extracted.cityFr,
        declarationCityAr: prev.declarationCityAr || extracted.cityAr,
      };
    });
    showToast('تم استخراج المعلومات وتعبئة الاستمارة بنجاح');
  }

  async function handleSaveCandidate(printAfter: boolean) {
    if (!user) return;
    const err = validateCandidateBeforeSave(formData);
    if (err) {
      setValidationError(err);
      return;
    }

    setValidationError(null);
    setIsSaving(true);

    const cleaned = sanitizeCandidatePayload({
      ...formData,
      status: printAfter ? 'ready' : formData.status === 'printed' ? 'printed' : 'ready',
    });
    const docId = editingId || generateDocId();
    const docPath = `candidates/${docId}`;

    try {
      const ref = doc(db, 'candidates', docId);
      if (editingId) {
        await updateDoc(ref, {
          ...cleaned,
          updatedAt: serverTimestamp(),
        });
        setRecords((prev) =>
          prev
            .map((r) =>
              r.id === docId
                ? { ...cleaned, id: docId, ownerId: user.uid, createdAtMs: r.createdAtMs, updatedAtMs: Date.now() }
                : r,
            )
            .sort((a, b) => b.updatedAtMs - a.updatedAtMs),
        );
      } else {
        await setDoc(ref, {
          ownerId: user.uid,
          ...cleaned,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const newRec: CandidateRecord = {
          ...cleaned,
          id: docId,
          ownerId: user.uid,
          createdAtMs: Date.now(),
          updatedAtMs: Date.now(),
        };
        setRecords((prev) => [newRec, ...prev]);
        setEditingId(docId);
      }

      setFormData(cleaned);
      showToast(editingId ? 'تم تحديث بيانات المترشح في قاعدة البيانات' : 'تم حفظ المترشح في قاعدة البيانات');
      if (printAfter) {
        setPrintSelection('all_10');
        setActiveTab('preview');
      }
    } catch (error) {
      setValidationError('تعذر حفظ البيانات في قاعدة البيانات. يرجى إعادة المحاولة أو تحديث الصفحة.');
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, docPath);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteCandidate(recordId: string) {
    if (!user) return;
    const docPath = `candidates/${recordId}`;
    try {
      await deleteDoc(doc(db, 'candidates', recordId));
      setRecords((prev) => prev.filter((r) => r.id !== recordId));
      if (editingId === recordId) {
        setEditingId(null);
        setFormData(createEmptyCandidate(defaults));
      }
      showToast('تم حذف سجل المترشح');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }

  async function handlePrintClick() {
    window.print();
    if (user && editingId && formData.status !== 'printed') {
      try {
        await updateDoc(doc(db, 'candidates', editingId), {
          status: 'printed',
          updatedAt: serverTimestamp(),
        });
        setFormData((prev) => ({ ...prev, status: 'printed' }));
        setRecords((prev) =>
          prev.map((r) => (r.id === editingId ? { ...r, status: 'printed', updatedAtMs: Date.now() } : r)),
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `candidates/${editingId}`);
      }
    }
  }

  async function handleSaveDefaults(next: UserDefaultsData) {
    if (!user) return;
    const cleaned = sanitizeUserDefaults(next);
    const ref = doc(db, 'userDefaults', user.uid);
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          ...cleaned,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ownerId: user.uid,
          ...cleaned,
          updatedAt: serverTimestamp(),
        });
      }
      setDefaults(cleaned);
      showToast('تم حفظ الإعدادات الافتراضية');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `userDefaults/${user.uid}`);
    }
  }

  function handleResetNew() {
    setEditingId(null);
    setValidationError(null);
    setPortraitUrl(null);
    setFormData(createEmptyCandidate(defaults));
    setActiveTab('scan');
  }

  function handleEditRecord(rec: CandidateRecord) {
    setEditingId(rec.id);
    setValidationError(null);
    setPortraitUrl(null);
    setFormData({
      title: rec.title,
      gender: rec.gender,
      firstNameFr: rec.firstNameFr,
      lastNameFr: rec.lastNameFr,
      firstNameAr: rec.firstNameAr,
      lastNameAr: rec.lastNameAr,
      cnie: rec.cnie,
      cnieExpiry: rec.cnieExpiry,
      birthDate: rec.birthDate,
      birthPlaceFr: rec.birthPlaceFr,
      birthPlaceAr: rec.birthPlaceAr,
      addressFr: rec.addressFr,
      addressAr: rec.addressAr,
      professionFr: rec.professionFr,
      professionAr: rec.professionAr,
      phone: rec.phone,
      drivingLicenseNumber: rec.drivingLicenseNumber,
      nationality: rec.nationality || 'Marocaine',
      requestType: rec.requestType === 'extension' ? 'extension' : 'first',
      webReference: rec.webReference || '',
      existingLicenseCategory: rec.existingLicenseCategory || '',
      existingLicenseDate: rec.existingLicenseDate || '',
      existingLicensePlace: rec.existingLicensePlace || '',
      prefecture: rec.prefecture,
      orderNumber: rec.orderNumber,
      orderYear: rec.orderYear,
      declarationCityFr: rec.declarationCityFr,
      declarationCityAr: rec.declarationCityAr,
      declarationDate: rec.declarationDate,
      hasDisease: rec.hasDisease,
      diseases: rec.diseases,
      doctorName: rec.doctorName,
      doctorCity: rec.doctorCity,
      categories: rec.categories,
      aptitudeStatus: rec.aptitudeStatus,
      restriction1: rec.restriction1,
      restriction2: rec.restriction2,
      restriction3: rec.restriction3,
      weightKg: rec.weightKg,
      heightCm: rec.heightCm,
      notes: rec.notes,
      status: rec.status,
    });
    setActiveTab('scan');
  }

  function handlePrintRecord(rec: CandidateRecord) {
    handleEditRecord(rec);
    setPrintSelection('all_10');
    setActiveTab('preview');
  }

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA]">
        <div className="text-sm text-[#64748B]">جارٍ التحقق من الحساب...</div>
      </div>
    );
  }

  // Signed-out gate — clean, focused entry screen
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-6" dir="rtl">
        <div className="max-w-lg w-full bg-white border border-[#E2E6EC] rounded-lg p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-md bg-[#0F6B5C]/10 text-[#0F6B5C] flex items-center justify-center mb-4">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-[#0F172A] text-balance">
              ملف السياقة الطبي
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              صوّر البطاقة الوطنية للمترشح لاستخراج معلوماته تلقائياً بالذكاء الاصطناعي، سجّل رقم هاتفه في قاعدة بياناتك الخاصة، واطبع الملفات الثلاثة كاملة (10 صفحات) جاهزة فوراً.
            </p>
          </div>

          <div className="border-t border-[#E2E6EC] pt-5 space-y-2 text-xs text-[#475569]">
            <div>• قراءة دقيقة للوجهين الأمامي والخلفي للبطاقة الوطنية المغربية (CNIE)</div>
            <div>• حفظ آمن وخاص لبيانات المترشحين وأرقام الهواتف مع إمكانية التصدير CSV</div>
            <div>• تعبئة فورية للملف الطبي (6 ص)، طلب اجتياز الامتحان NARSA (1 ص)، وملف الامتحان والمحاضر (3 ص)</div>
          </div>

          {authError && (
            <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSignIn()}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B] transition-colors"
          >
            تسجيل الدخول بحساب Google للمتابعة
          </button>

          <PWAInstallButton variant="full" />
        </div>
        <OfflineIndicator />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA]" dir="rtl">
      {/* Top Navigation Bar — clean 3-zone contract, hidden on print */}
      <header className="no-print bg-white border-b border-[#E2E6EC] sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('scan');
            }}
            className="text-base font-bold text-[#0F172A] whitespace-nowrap shrink-0"
          >
            ملف السياقة الطبي
          </a>

          <nav className="flex items-center gap-5 sm:gap-7 text-sm font-medium overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('scan')}
              className={`inline-flex items-center gap-1.5 py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'scan'
                  ? 'border-[#0F6B5C] text-[#0F172A]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <ScanLine className="w-4 h-4" />
              مسح وتعبئة
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('records')}
              className={`inline-flex items-center gap-1.5 py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'records'
                  ? 'border-[#0F6B5C] text-[#0F172A]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Database className="w-4 h-4" />
              قاعدة المترشحين
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`inline-flex items-center gap-1.5 py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'preview'
                  ? 'border-[#0F6B5C] text-[#0F172A]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Printer className="w-4 h-4" />
              معاينة وطباعة
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`inline-flex items-center gap-1.5 py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'settings'
                  ? 'border-[#0F6B5C] text-[#0F172A]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Settings className="w-4 h-4" />
              الإعدادات
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#475569] border border-[#E2E6EC] rounded-md hover:bg-[#F8FAFC] hover:text-[#0F172A] whitespace-nowrap shrink-0"
              title={user.email || 'تسجيل الخروج'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Main Content */}
      <main className={activeTab === 'preview' ? 'py-6 print:p-0' : 'max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6'}>
        {toastMsg && (
          <div className="no-print fixed bottom-5 left-5 z-50 px-4 py-2.5 bg-[#0F172A] text-white text-xs font-medium rounded-md">
            {toastMsg}
          </div>
        )}

        {/* SCAN & EDIT TAB */}
        {activeTab === 'scan' && (
          <div className="space-y-6">
            <DocumentScanner onExtracted={handleExtracted} />
            <CandidateForm
              value={formData}
              onChange={setFormData}
              onSave={(printAfter) => void handleSaveCandidate(printAfter)}
              onReset={handleResetNew}
              isSaving={isSaving}
              isEditing={Boolean(editingId)}
              portraitUrl={portraitUrl}
              onPortraitChange={setPortraitUrl}
              validationError={validationError}
            />
          </div>
        )}

        {/* RECORDS DATABASE TAB */}
        {activeTab === 'records' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-lg font-bold text-[#0F172A]">قاعدة بيانات المترشحين</h1>
              <span className="text-xs text-[#64748B] font-mono-tabular">
                {records.length} ملف محفوظ
              </span>
            </div>
            <CandidatesTable
              records={records}
              isLoading={loadingRecords}
              onEdit={handleEditRecord}
              onPrint={handlePrintRecord}
              onDelete={(id) => void handleDeleteCandidate(id)}
              onNewCandidate={handleResetNew}
            />
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <SettingsPanel defaults={defaults} onSave={handleSaveDefaults} />
        )}

        {/* PRINT PREVIEW TAB */}
        {activeTab === 'preview' && (
          <div>
            {/* Print Controls Bar (hidden when printing) */}
            <div className="no-print max-w-[210mm] mx-auto mb-5 px-4 sm:px-0 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('scan')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] whitespace-nowrap"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  العودة للتعديل
                </button>

                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E2E6EC]/70 rounded-md">
                  {(
                    [
                      { id: 'all_10', label: 'الكل (10 صفحات)' },
                      { id: 'medical_6', label: 'الملف الطبي (6)' },
                      { id: 'demande_1', label: 'طلب NARSA (1)' },
                      { id: 'examen_3', label: 'ملف الامتحان (3)' },
                      { id: 'p1', label: 'التصريح (ص1)' },
                      { id: 'p2', label: 'الشهادة (ص2)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPrintSelection(opt.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        printSelection === opt.id
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handlePrintClick()}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B] whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                طباعة أو حفظ PDF
              </button>
            </div>

            <div className="overflow-x-auto pb-8 print:overflow-visible print:pb-0">
              <DossierPrintPages
                data={formData}
                portraitUrl={portraitUrl}
                selection={printSelection}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
