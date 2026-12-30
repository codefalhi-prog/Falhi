import { useEffect, useRef, useState } from 'react';
import { Camera, FileUp, Loader2, RotateCcw, ScanLine, Trash2, AlertCircle, X } from 'lucide-react';
import { auth } from '../lib/firebase.ts';
import type { ExtractedCnieResult } from '../types.ts';

interface EncodedImage {
  data: string;
  mimeType: string;
  previewUrl: string;
  name: string;
}

type SlotKey = 'front' | 'back' | 'extra';

interface DocumentScannerProps {
  onExtracted: (result: ExtractedCnieResult) => void;
}

async function compressImageFile(file: File): Promise<EncodedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
      el.src = objectUrl;
    });

    const maxDim = 1600;
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('تعذر معالجة الصورة.');
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    const base64 = dataUrl.split(',')[1] || '';
    return {
      data: base64,
      mimeType: 'image/jpeg',
      previewUrl: dataUrl,
      name: file.name,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function DocumentScanner({ onExtracted }: DocumentScannerProps) {
  const [front, setFront] = useState<EncodedImage | null>(null);
  const [back, setBack] = useState<EncodedImage | null>(null);
  const [extra, setExtra] = useState<EncodedImage | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [cameraSlot, setCameraSlot] = useState<SlotKey | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!cameraSlot) return;
    let active = true;
    setCameraError(null);

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        setCameraError('تعذر تشغيل الكاميرا. يرجى السماح بالوصول إلى الكاميرا أو رفع صورة من الجهاز.');
      }
    };

    void startCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [cameraSlot]);

  function setSlotImage(slot: SlotKey, value: EncodedImage | null) {
    if (slot === 'front') setFront(value);
    else if (slot === 'back') setBack(value);
    else setExtra(value);
  }

  async function handleFileSelect(slot: SlotKey, file: File | undefined) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('يرجى اختيار صورة بصيغة JPG أو PNG أو WebP.');
      return;
    }
    setErrorMsg(null);
    try {
      const encoded = await compressImageFile(file);
      setSlotImage(slot, encoded);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر تحميل الصورة.');
    }
  }

  function handleCaptureSnapshot() {
    if (!videoRef.current || !cameraSlot) return;
    const video = videoRef.current;
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const base64 = dataUrl.split(',')[1] || '';
    setSlotImage(cameraSlot, {
      data: base64,
      mimeType: 'image/jpeg',
      previewUrl: dataUrl,
      name: `capture-${cameraSlot}.jpg`,
    });
    setCameraSlot(null);
  }

  async function handleRunExtraction() {
    if (!front && !back && !extra) {
      setErrorMsg('يرجى تصوير أو رفع صورة الوجه الأمامي للبطاقة الوطنية على الأقل.');
      return;
    }
    const user = auth.currentUser;
    if (!user) {
      setErrorMsg('يرجى تسجيل الدخول أولاً.');
      return;
    }

    setIsScanning(true);
    setErrorMsg(null);
    setWarnings([]);

    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/extract-cnie', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          frontImage: front ? { data: front.data, mimeType: front.mimeType } : undefined,
          backImage: back ? { data: back.data, mimeType: back.mimeType } : undefined,
          extraImage: extra ? { data: extra.data, mimeType: extra.mimeType } : undefined,
        }),
      });

      const payload = (await response.json()) as { data?: ExtractedCnieResult; error?: string };
      if (!response.ok || !payload.data) {
        throw new Error(payload.error || 'تعذر استخراج البيانات من الوثيقة.');
      }

      setWarnings(payload.data.warnings || []);
      onExtracted(payload.data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ أثناء تحليل الصورة.');
    } finally {
      setIsScanning(false);
    }
  }

  function handleClearAll() {
    setFront(null);
    setBack(null);
    setExtra(null);
    setErrorMsg(null);
    setWarnings([]);
  }

  const slots: {
    key: SlotKey;
    title: string;
    subtitle: string;
    image: EncodedImage | null;
  }[] = [
    {
      key: 'front',
      title: 'الوجه الأمامي للبطاقة',
      subtitle: 'الاسم، النسب، تاريخ ومكان الازدياد، رقم CNIE',
      image: front,
    },
    {
      key: 'back',
      title: 'الوجه الخلفي للبطاقة',
      subtitle: 'العنوان الكامل، رمز MRZ للتحقق الدقيق',
      image: back,
    },
    {
      key: 'extra',
      title: 'وثيقة إضافية (اختياري)',
      subtitle: 'رخصة سياقة قديمة أو ورقة رقم الهاتف',
      image: extra,
    },
  ];

  return (
    <div className="bg-white border border-[#E2E6EC] rounded-lg p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            تصوير أو رفع البطاقة الوطنية
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            تُقرأ الصور مؤقتاً لاستخراج النصوص فقط ولا تُرفع إلى قاعدة البيانات حفاظاً على الخصوصية.
          </p>
        </div>

        {(front || back || extra) && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] px-2.5 py-1.5 rounded-md border border-[#E2E6EC] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            مسح الصور
          </button>
        )}
      </div>

      {/* Camera modal overlay */}
      {cameraSlot && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/85 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg overflow-hidden max-w-xl w-full border border-[#E2E6EC]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E6EC]">
              <div className="text-sm font-semibold text-[#0F172A]">
                {cameraSlot === 'front'
                  ? 'التقاط الوجه الأمامي للبطاقة الوطنية'
                  : cameraSlot === 'back'
                    ? 'التقاط الوجه الخلفي للبطاقة الوطنية'
                    : 'التقاط وثيقة إضافية'}
              </div>
              <button
                type="button"
                onClick={() => setCameraSlot(null)}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md"
                aria-label="إغلاق الكاميرا"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative bg-black aspect-[4/3] flex items-center justify-center overflow-hidden">
              {cameraError ? (
                <div className="text-sm text-white text-center px-6">{cameraError}</div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* CNIE Card alignment frame */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
                    <div className="w-full max-w-sm aspect-[1.586/1] border-2 border-white/80 rounded-lg" />
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#F7F8FA]">
              <span className="text-xs text-[#64748B]">
                ضع البطاقة داخل الإطار وتجنب انعكاس الضوء
              </span>
              <button
                type="button"
                disabled={Boolean(cameraError)}
                onClick={handleCaptureSnapshot}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4" />
                التقاط الصورة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3 Document Slots */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {slots.map((slot) => (
          <div
            key={slot.key}
            className="border border-dashed border-[#CBD5E1] rounded-lg p-3 flex flex-col justify-between bg-[#FBFDFF]"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-medium text-[#0F172A]">{slot.title}</span>
                {slot.image && (
                  <button
                    type="button"
                    onClick={() => setSlotImage(slot.key, null)}
                    className="text-[#94A3B8] hover:text-[#DC2626] p-1"
                    aria-label="حذف الصورة"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#64748B] mb-2.5 leading-snug">{slot.subtitle}</p>

              {slot.image ? (
                <div className="aspect-[1.6/1] rounded-md overflow-hidden border border-[#E2E6EC] bg-white mb-2.5">
                  <img
                    src={slot.image.previewUrl}
                    alt={slot.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[1.6/1] rounded-md bg-[#F1F5F9] flex items-center justify-center mb-2.5">
                  <ScanLine className="w-7 h-7 text-[#94A3B8]" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCameraSlot(slot.key)}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E6EC] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
              >
                <Camera className="w-3.5 h-3.5" />
                كاميرا
              </button>
              <label className="inline-flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E6EC] rounded-md hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap">
                <FileUp className="w-3.5 h-3.5" />
                رفع صورة
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileSelect(slot.key, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Extract Action Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => void handleRunExtraction()}
          disabled={isScanning || (!front && !back && !extra)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          {isScanning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              جارٍ قراءة البطاقة واستخراج المعلومات...
            </>
          ) : (
            <>
              <ScanLine className="w-4 h-4" />
              استخراج المعلومات وتعبئة الاستمارة تلقائياً
            </>
          )}
        </button>

        <span className="text-xs text-[#64748B]">
          يمكنك مراجعة وتعديل أي حقل بعد الاستخراج قبل الحفظ والطباعة
        </span>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="mt-3 flex items-start gap-2 p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Extraction Warnings */}
      {warnings.length > 0 && (
        <div className="mt-3 p-3 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] space-y-1">
          <div className="font-semibold">ملاحظات للتحقق اليدوي:</div>
          <ul className="list-disc list-inside space-y-0.5">
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
