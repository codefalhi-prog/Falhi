import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  variant?: 'header' | 'full';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  async function handleClick() {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  }

  // Only show fallback guide button on mobile/Android/iOS or full login variant
  if (!isInstallable && !isIOS && !isAndroid && variant === 'header') {
    return null;
  }

  const buttonClass =
    variant === 'full'
      ? 'w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-[#0F6B5C] bg-[#0F6B5C]/5 border border-[#0F6B5C]/25 rounded-md hover:bg-[#0F6B5C]/10 transition-colors'
      : 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F6B5C] bg-[#0F6B5C]/8 border border-[#0F6B5C]/25 rounded-md hover:bg-[#0F6B5C]/15 transition-colors whitespace-nowrap shrink-0';

  return (
    <>
      <button type="button" onClick={() => void handleClick()} className={buttonClass}>
        {isInstallable ? <Download className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
        <span>{variant === 'full' ? 'تثبيت التطبيق على الهاتف (Android / iPhone)' : 'تثبيت'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 flex items-center justify-center p-4" dir="rtl">
          <div className="max-w-sm w-full bg-white border border-[#E2E6EC] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E6EC] pb-3">
              <h3 className="text-sm font-semibold text-[#0F172A]">تثبيت التطبيق على الهاتف</h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-[#64748B] hover:text-[#0F172A]"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="list-decimal list-inside space-y-2 text-xs text-[#334155] leading-relaxed">
                <li>افتح هذا الرابط في متصفح <strong>Safari</strong>.</li>
                <li>اضغط على زر <strong>مشاركة (Share)</strong> أسفل الشاشة.</li>
                <li>اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</li>
              </ol>
            ) : (
              <ol className="list-decimal list-inside space-y-2 text-xs text-[#334155] leading-relaxed">
                <li>افتح الرابط في متصفح <strong>Google Chrome</strong> على هاتف أندرويد.</li>
                <li>اضغط على قائمة <strong>النقاط الثلاث (⋮)</strong> أعلى المتصفح.</li>
                <li>اختر <strong>تثبيت التطبيق (Install app)</strong> أو <strong>إضافة إلى الشاشة الرئيسية</strong>.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2 text-xs font-medium text-white bg-[#0F6B5C] rounded-md hover:bg-[#0C574B]"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
}
