import type { CandidateFormData, LicenseCategory } from '../types.ts';
import { formatCategorySummary } from '../lib/validation.ts';
import { DemandeNarsaPage, DossierExamenPages } from './NarsaPrintPages.tsx';

export type PrintPageSelection = 'all_10' | 'medical_6' | 'demande_1' | 'examen_3' | 'p1' | 'p2';

interface DossierPrintPagesProps {
  data: CandidateFormData;
  portraitUrl: string | null;
  selection?: PrintPageSelection;
}

function hasCat(data: CandidateFormData, cat: LicenseCategory): boolean {
  return data.categories.includes(cat);
}

function CategoryTable({ data }: { data: CandidateFormData }) {
  return (
    <table className="dossier-table text-[11px]">
      <thead>
        <tr>
          <th style={{ width: '32%' }}>Catégorie</th>
          <th style={{ width: '18%' }}>Cocher</th>
          <th style={{ width: '32%' }}>Catégorie</th>
          <th style={{ width: '18%' }}>Cocher</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="font-normal">A1/A</td>
          <td className="text-center font-bold text-[13px]">{hasCat(data, 'A1_A') ? '✕' : ''}</td>
          <td className="font-normal">C</td>
          <td className="text-center font-bold text-[13px]">{hasCat(data, 'C') ? '✕' : ''}</td>
        </tr>
        <tr>
          <td className="font-normal">B à usage privé / E (B)</td>
          <td className="text-center font-bold text-[13px]">{hasCat(data, 'B_PRIVE') ? '✕' : ''}</td>
          <td className="font-normal">E (C)</td>
          <td className="text-center font-bold text-[13px]">{hasCat(data, 'EC') ? '✕' : ''}</td>
        </tr>
        <tr>
          <td rowSpan={2} className="font-normal">
            B à usage public
          </td>
          <td rowSpan={2} className="text-center font-bold text-[13px]">
            {hasCat(data, 'B_PUBLIC') ? '✕' : ''}
          </td>
          <td className="font-normal">D</td>
          <td className="text-center font-bold text-[13px]">{hasCat(data, 'D') ? '✕' : ''}</td>
        </tr>
        <tr>
          <td className="font-normal">E (D)</td>
          <td className="text-center font-bold text-[13px]">{hasCat(data, 'ED') ? '✕' : ''}</td>
        </tr>
      </tbody>
    </table>
  );
}

function DottedLines({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-0.5 w-full">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="border-b border-dotted border-black h-[19px]" />
      ))}
    </div>
  );
}

function TitleLabel({ title }: { title: CandidateFormData['title'] }) {
  return (
    <span>
      <span className={title === 'Mlle' ? 'font-bold underline' : ''}>Mlle</span>
      {', '}
      <span className={title === 'Mme' ? 'font-bold underline' : ''}>Mme</span>
      {', '}
      <span className={title === 'Mr' ? 'font-bold underline' : ''}>Mr</span>
    </span>
  );
}

export function DossierPrintPages({
  data,
  portraitUrl,
  selection = 'all_10',
}: DossierPrintPagesProps) {
  const fullNameFr = [data.lastNameFr, data.firstNameFr].filter(Boolean).join(' ');
  const fullNameAr = [data.lastNameAr, data.firstNameAr].filter(Boolean).join(' ');
  const categoryText = formatCategorySummary(data.categories);
  const sexLabel = data.gender === 'F' ? 'Féminin' : 'Masculin';
  const showP1 = selection === 'all_10' || selection === 'medical_6' || selection === 'p1';
  const showP2 = selection === 'all_10' || selection === 'medical_6' || selection === 'p2';
  const showP3to6 = selection === 'all_10' || selection === 'medical_6';
  const showDemande = selection === 'all_10' || selection === 'demande_1';
  const showExamen = selection === 'all_10' || selection === 'examen_3';

  const dateParts = data.declarationDate.split('/');
  const dayPart = dateParts[0] || '';
  const monthPart = dateParts[1] || '';
  const yearPart = dateParts[2] || '';

  return (
    <div className="print-container">
      {/* ==================== PAGE 1: DECLARATION SUR L'HONNEUR ==================== */}
      {showP1 && (
        <section className="dossier-sheet flex flex-col justify-between">
          <div>
            {/* Bilingual Title */}
            <div className="text-center mb-8 mt-2">
              <div className="dossier-sheet-ar text-[16px] font-bold mb-1" dir="rtl">
                تصريح بالشرف للمرشح أو السائق
              </div>
              <div className="text-[14.5px] font-bold tracking-wide mb-1" dir="ltr">
                DECLARATION SUR L&apos;HONNEUR DU CANDIDAT / CONDUCTEUR
              </div>
              <div className="dossier-sheet-ar text-[11px]" dir="rtl">
                ( شهادة طبية للحصول على أو تجديد رخصة السياقة )
              </div>
              <div className="text-[11px] mt-0.5" dir="ltr">
                (visite médicale pour l&apos;obtention ou le renouvellement du permis de conduire)
              </div>
            </div>

            {/* Parallel FR / AR Personal Fields */}
            <div className="space-y-4 mb-9 text-[11px]">
              {/* Full Name */}
              <div className="grid grid-cols-2 gap-6 items-end">
                <div dir="ltr" className="flex items-end gap-1.5">
                  <span className="whitespace-nowrap">
                    Je soussigné(e), <TitleLabel title={data.title} /> :
                  </span>
                  <span className="dotted-fill flex-1">{fullNameFr}</span>
                </div>
                <div dir="rtl" className="dossier-sheet-ar flex items-end gap-1.5">
                  <span className="whitespace-nowrap">أنا الموقع(ة) أسفله :</span>
                  <span className="dotted-fill flex-1 text-right">{fullNameAr}</span>
                </div>
              </div>

              {/* Birth Date & Place */}
              <div className="grid grid-cols-2 gap-6 items-end">
                <div dir="ltr" className="flex items-end gap-1.5">
                  <span className="whitespace-nowrap">Né(e) le :</span>
                  <span className="dotted-fill w-[82px] text-center font-mono-tabular">
                    {data.birthDate}
                  </span>
                  <span className="whitespace-nowrap">à</span>
                  <span className="dotted-fill flex-1">{data.birthPlaceFr}</span>
                </div>
                <div dir="rtl" className="dossier-sheet-ar flex items-end gap-1.5">
                  <span className="whitespace-nowrap">المزداد(ة) في :</span>
                  <span className="dotted-fill w-[86px] text-center font-mono-tabular" dir="ltr">
                    {data.birthDate}
                  </span>
                  <span className="whitespace-nowrap">بـ</span>
                  <span className="dotted-fill flex-1 text-right">{data.birthPlaceAr}</span>
                </div>
              </div>

              {/* CNIE */}
              <div className="grid grid-cols-2 gap-6 items-end">
                <div dir="ltr" className="flex items-end gap-1.5">
                  <span className="whitespace-nowrap">CNIE :</span>
                  <span className="dotted-fill flex-1 font-mono-tabular">{data.cnie}</span>
                </div>
                <div dir="rtl" className="dossier-sheet-ar flex items-end gap-1.5">
                  <span className="whitespace-nowrap">ب . و . ت . إ :</span>
                  <span className="dotted-fill flex-1 text-right font-mono-tabular" dir="ltr">
                    {data.cnie}
                  </span>
                </div>
              </div>

              {/* Profession */}
              <div className="grid grid-cols-2 gap-6 items-end">
                <div dir="ltr" className="flex items-end gap-1.5">
                  <span className="whitespace-nowrap">Profession :</span>
                  <span className="dotted-fill flex-1">{data.professionFr}</span>
                </div>
                <div dir="rtl" className="dossier-sheet-ar flex items-end gap-1.5">
                  <span className="whitespace-nowrap">المهنة :</span>
                  <span className="dotted-fill flex-1 text-right">{data.professionAr}</span>
                </div>
              </div>

              {/* Residence Address */}
              <div className="grid grid-cols-2 gap-6 items-start">
                <div dir="ltr" className="space-y-2">
                  <div className="flex items-end gap-1.5">
                    <span className="whitespace-nowrap">Résidant(e) à :</span>
                    <span className="dotted-fill flex-1 text-[10.5px]">
                      {data.addressFr.slice(0, 42)}
                    </span>
                  </div>
                  <div className="dotted-line-row text-[10.5px]">
                    {data.addressFr.slice(42)}
                  </div>
                </div>
                <div dir="rtl" className="dossier-sheet-ar space-y-2">
                  <div className="flex items-end gap-1.5">
                    <span className="whitespace-nowrap">القاطن(ة) بـ :</span>
                    <span className="dotted-fill flex-1 text-right text-[10.5px]">
                      {data.addressAr.slice(0, 42)}
                    </span>
                  </div>
                  <div className="dotted-line-row text-right text-[10.5px]">
                    {data.addressAr.slice(42)}
                  </div>
                </div>
              </div>
            </div>

            {/* Attestation */}
            <div className="grid grid-cols-2 gap-8 mb-8 text-[11px] leading-relaxed">
              <div dir="ltr">
                <div className="font-bold mb-2">Atteste sur l&apos;honneur les faits suivants :</div>
                <p>
                  - Toutes les informations que je communiquerai au médecin en charge de la visite
                  médicale d&apos;aptitude pour permis de conduire seront exactes.
                </p>
              </div>
              <div dir="rtl" className="dossier-sheet-ar">
                <div className="font-bold mb-2">أشهد بشرفي بما يلي :</div>
                <p>
                  - أن المعلومات التي سأدلي بها للطبيب المكلف بالفحص الطبي للأهلية لرخصة السياقة
                  ستكون صحيحة.
                </p>
              </div>
            </div>

            {/* A ce jour */}
            <div className="mb-8 text-[11px]">
              <div className="grid grid-cols-2 gap-8 mb-3 font-bold">
                <div dir="ltr">A ce jour (1) :</div>
                <div dir="rtl" className="dossier-sheet-ar">
                  أنه لتاريخ هذا اليوم (1) :
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-3.5 items-center">
                <div dir="ltr" className="flex items-center gap-2 pl-4">
                  <span className="dossier-checkbox">{!data.hasDisease ? '✕' : ''}</span>
                  <span>Je ne souffre d&apos;aucune maladie</span>
                </div>
                <div dir="rtl" className="dossier-sheet-ar flex items-center gap-2 pr-4">
                  <span className="dossier-checkbox">{!data.hasDisease ? '✕' : ''}</span>
                  <span>لا أعاني من أي مرض</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-4 items-start">
                <div dir="ltr" className="flex items-start gap-2 pl-4">
                  <span className="dossier-checkbox mt-0.5">{data.hasDisease ? '✕' : ''}</span>
                  <span>Je souffre de la (des) maladie(s) citée(s) ci-après :</span>
                </div>
                <div dir="rtl" className="dossier-sheet-ar flex items-start gap-2 pr-4">
                  <span className="dossier-checkbox mt-0.5">{data.hasDisease ? '✕' : ''}</span>
                  <span>أعاني من المرض أو الأمراض التالية :</span>
                </div>
              </div>

              {/* 3 full-width dotted lines for disease description */}
              <div className="space-y-1.5 mt-4">
                <div className="dotted-line-row">
                  {data.hasDisease ? data.diseases.slice(0, 95) : ''}
                </div>
                <div className="dotted-line-row">
                  {data.hasDisease ? data.diseases.slice(95, 190) : ''}
                </div>
                <div className="dotted-line-row">
                  {data.hasDisease ? data.diseases.slice(190, 285) : ''}
                </div>
              </div>
            </div>

            {/* Engagement */}
            <div className="grid grid-cols-2 gap-8 mb-12 text-[11px] leading-relaxed">
              <div dir="ltr">
                Par le présent engagement, je prends connaissance des conséquences et poursuites
                auxquelles je m&apos;expose en cas de fausses déclarations.
              </div>
              <div dir="rtl" className="dossier-sheet-ar">
                من خلال هذا الالتزام، أحطت علماً بالنتائج والمتابعات التي أتعرض لها في حالة الإدلاء
                بتصريحات كاذبة.
              </div>
            </div>

            {/* Fait à ... le ... */}
            <div className="grid grid-cols-2 gap-8 items-end mb-10 text-[11px]">
              <div dir="ltr" className="flex items-end gap-1.5">
                <span className="whitespace-nowrap">Fait à</span>
                <span className="dotted-fill flex-1 text-center">{data.declarationCityFr}</span>
                <span className="whitespace-nowrap">, le</span>
                <span className="dotted-fill w-[100px] text-center font-mono-tabular">
                  {data.declarationDate}
                </span>
              </div>
              <div dir="rtl" className="dossier-sheet-ar flex items-end gap-1.5">
                <span className="whitespace-nowrap">حرر بـ</span>
                <span className="dotted-fill flex-1 text-center">{data.declarationCityAr}</span>
                <span className="whitespace-nowrap">في</span>
                <span className="dotted-fill w-[100px] text-center font-mono-tabular" dir="ltr">
                  {data.declarationDate}
                </span>
              </div>
            </div>

            {/* Legalized signature */}
            <div className="flex justify-end pr-6 mt-8">
              <div className="text-center">
                <div className="font-bold text-[11.5px]">Signature légalisée</div>
                <div className="dossier-sheet-ar font-bold text-[11.5px] mt-0.5">
                  التوقيع مصادق عليه
                </div>
              </div>
            </div>
          </div>

          {/* Footnotes */}
          <div className="flex justify-between items-center text-[9.5px] pt-4">
            <div dir="ltr">(1) Rayer la mention inutile</div>
            <div dir="rtl" className="dossier-sheet-ar">
              (1) يشطب على الإشارة غير المفيدة
            </div>
          </div>
        </section>
      )}

      {/* ==================== PAGE 2: CERTIFICAT MEDICAL (VOLET N°1) ==================== */}
      {showP2 && (
        <section className="dossier-sheet flex flex-col justify-between" dir="ltr">
          <div>
            {/* Top Header + Photo Box */}
            <div className="flex justify-between items-start gap-6 mb-5">
              <div className="flex-1 pt-2">
                <div className="text-center font-bold text-[12px] underline leading-snug mb-3">
                  CERTIFICAT MEDICAL D&apos;APTITUDE
                  <br />
                  A LA CONDUITE DES VEHICULES A MOTEUR ETABLI
                  <br />
                  PAR LE MEDECIN AGREE EXAMINATEUR
                </div>
                <div className="text-center text-[11px] font-medium mb-4">VOLET N°1</div>
                <div className="space-y-2.5 text-[11px]">
                  <div className="flex items-end gap-2">
                    <span className="whitespace-nowrap">Préfecture/Province</span>
                    <span className="dotted-fill flex-1">{data.prefecture}</span>
                  </div>
                  <div className="flex items-end gap-1.5">
                    <span className="whitespace-nowrap">n° ordre</span>
                    <span className="dotted-fill w-[72px] text-center font-mono-tabular">
                      {data.orderNumber}
                    </span>
                    <span>/</span>
                    <span className="dotted-fill w-[64px] text-center font-mono-tabular">
                      {data.orderYear}
                    </span>
                  </div>
                </div>
              </div>

              {/* Photo box */}
              <div className="w-[34mm] h-[42mm] border-[1.2px] border-black flex items-center justify-center overflow-hidden shrink-0">
                {portraitUrl ? (
                  <img
                    src={portraitUrl}
                    alt="Photo candidat"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-bold text-[12px]">Photo</span>
                )}
              </div>
            </div>

            {/* Partie réservée au candidat */}
            <div className="mb-8">
              <div className="text-center font-bold text-[11.5px] underline mb-4">
                Partie réservée au candidat¹
              </div>
              <div className="space-y-2.5 text-[11px]">
                <div className="flex items-end gap-1.5">
                  <span className="whitespace-nowrap">
                    <TitleLabel title={data.title} /> :
                  </span>
                  <span className="dotted-fill w-[65%]">{fullNameFr}</span>
                </div>
                <div className="flex items-end gap-1.5">
                  <span className="whitespace-nowrap">Né(e) le :</span>
                  <span className="dotted-fill w-[95px] text-center font-mono-tabular">
                    {data.birthDate}
                  </span>
                  <span className="whitespace-nowrap">à</span>
                  <span className="dotted-fill w-[42%]">{data.birthPlaceFr}</span>
                </div>
                <div className="flex items-end gap-4">
                  <div className="flex items-end gap-1.5 w-[42%]">
                    <span className="whitespace-nowrap">CNIE :</span>
                    <span className="dotted-fill flex-1 font-mono-tabular">{data.cnie}</span>
                  </div>
                  <div className="flex items-end gap-1.5 flex-1">
                    <span className="whitespace-nowrap">Permis de conduire :</span>
                    <span className="dotted-fill flex-1 font-mono-tabular">
                      {data.drivingLicenseNumber}
                    </span>
                  </div>
                </div>
                <div className="flex items-end gap-1.5">
                  <span className="whitespace-nowrap">Profession :</span>
                  <span className="dotted-fill flex-1">{data.professionFr}</span>
                </div>
                <div className="flex items-end gap-1.5">
                  <span className="whitespace-nowrap">Demeurant à² :</span>
                  <span className="dotted-fill flex-1">{data.addressFr}</span>
                </div>
              </div>

              <div className="flex justify-end mt-5 pr-4 text-[11px]">
                <span>Signature du candidat</span>
              </div>
            </div>

            {/* Partie réservée au médecin */}
            <div>
              <div className="text-center font-bold text-[11.5px] underline mb-4">
                Partie réservée au médecin
              </div>
              <p className="text-[11px] leading-[1.9] mb-4">
                Je soussigné(e), Dr{' '}
                <span className="dotted-fill min-w-[215px]">{data.doctorName}</span> médecin agréé
                pour l&apos;examen médical d&apos;aptitude à la conduite de véhicules à moteur dans
                la ville de <span className="dotted-fill min-w-[140px]">{data.doctorCity}</span>{' '}
                Province/Préfecture de{' '}
                <span className="dotted-fill min-w-[155px]">{data.prefecture}</span> déclare avoir
                examiné le candidat susnommé pour la conduite des véhicules à moteur de catégorie :
              </p>

              <div className="mb-5">
                <CategoryTable data={data} />
              </div>

              <p className="text-[11px] leading-relaxed mb-3">
                Au terme de cet examen, je certifie avoir vérifié l&apos;aptitude du candidat à la
                conduite et conclus que l&apos;intéressé(e) est :
              </p>

              <div className="space-y-4 text-[11px]">
                <div>
                  <div className="flex items-start gap-2">
                    <span className="dossier-checkbox mt-0.5">
                      {data.aptitudeStatus === 'without_restrictions' ? '✕' : ''}
                    </span>
                    <span>
                      <strong>APTE</strong> sans restrictions à la conduite d&apos;un véhicule à
                      moteur de la ou des catégories demandées suivantes :
                    </span>
                  </div>
                  <div className="dotted-line-row mt-1 ml-5">
                    {data.aptitudeStatus === 'without_restrictions' ? categoryText : ''}
                  </div>
                </div>

                <div>
                  <div className="flex items-start gap-2">
                    <span className="dossier-checkbox mt-0.5">
                      {data.aptitudeStatus === 'with_restrictions' ? '✕' : ''}
                    </span>
                    <span>
                      <strong>APTE</strong> à la conduite d&apos;un véhicule à moteur de la ou des
                      catégories demandées suivantes :
                    </span>
                  </div>
                  <div className="dotted-line-row mt-1 ml-5">
                    {data.aptitudeStatus === 'with_restrictions' ? categoryText : ''}
                  </div>

                  <div className="mt-2.5 ml-5">
                    <span className="font-bold underline">avec les restrictions ou conditions</span>{' '}
                    (limitation de la durée, appareillage ou aménagements) :
                    <div className="space-y-1 mt-1.5 ml-5">
                      <div className="flex items-end gap-2">
                        <span>*</span>
                        <span className="dotted-fill flex-1">
                          {data.aptitudeStatus === 'with_restrictions' ? data.restriction1 : ''}
                        </span>
                      </div>
                      <div className="flex items-end gap-2">
                        <span>*</span>
                        <span className="dotted-fill flex-1">
                          {data.aptitudeStatus === 'with_restrictions' ? data.restriction2 : ''}
                        </span>
                      </div>
                      <div className="flex items-end gap-2">
                        <span>*</span>
                        <span className="dotted-fill flex-1">
                          {data.aptitudeStatus === 'with_restrictions' ? data.restriction3 : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Signature & Stamp */}
              <div className="flex justify-end mt-8 pr-2 text-[11px]">
                <div className="w-[260px] space-y-5">
                  <div className="flex items-end gap-1.5">
                    <span className="whitespace-nowrap">Fait à</span>
                    <span className="dotted-fill flex-1 text-center">{data.declarationCityFr}</span>
                    <span className="whitespace-nowrap">, le</span>
                    <span className="dotted-fill w-[85px] text-center font-mono-tabular">
                      {data.declarationDate}
                    </span>
                  </div>
                  <div className="text-right italic pr-4">Signature et cachet</div>
                  <div className="flex items-end gap-1.5 pt-1">
                    <span className="whitespace-nowrap">Dr</span>
                    <span className="dotted-fill flex-1">{data.doctorName}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footnotes */}
          <div className="text-[9.5px] leading-snug pt-3">
            <div>¹Partie à remplir par le candidat.</div>
            <div>²Adresse mentionnée dans la CNIE.</div>
          </div>
        </section>
      )}

      {/* ==================== PAGE 3: DOSSIER MEDICAL (IDENTIFICATION & ANAMNESE) ==================== */}
      {showP3to6 && (
        <section className="dossier-sheet" dir="ltr">
          {/* Header Box */}
          <table className="dossier-table mb-5">
            <tbody>
              <tr>
                <td className="text-center font-bold text-[12px] underline leading-snug py-2.5">
                  DOSSIER MEDICAL DES CANDIDATS POUR L&apos;OBTENTION,
                  <br />
                  L&apos;EXTENSION OU LE MAINTIEN DU PERMIS DE CONDUIRE
                </td>
                <td style={{ width: '28%' }} className="text-center text-[10.5px] py-2">
                  <div className="font-medium mb-1">N° d&apos;ordre / an</div>
                  <div className="flex items-end justify-center gap-1">
                    <span className="dotted-fill w-[48px] text-center font-mono-tabular">
                      {data.orderNumber}
                    </span>
                    <span>/</span>
                    <span className="dotted-fill w-[42px] text-center font-mono-tabular">
                      {data.orderYear}
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* IDENTIFICATION */}
          <div className="font-bold text-[13px] mb-3">IDENTIFICATION</div>
          <div className="space-y-3 text-[11px] mb-6">
            <div className="grid grid-cols-2 gap-6 items-end">
              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap">Nom :</span>
                <span className="dotted-fill flex-1">{data.lastNameFr}</span>
              </div>
              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap">Prénom :</span>
                <span className="dotted-fill flex-1">{data.firstNameFr}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 items-end">
              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap">Sexe :</span>
                <span className="dotted-fill flex-1">{sexLabel}</span>
              </div>
              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap">Date de naissance :</span>
                <span className="dotted-fill flex-1 font-mono-tabular">{data.birthDate}</span>
              </div>
            </div>
            <div className="flex items-end gap-2">
              <span className="whitespace-nowrap">Adresse :</span>
              <span className="dotted-fill flex-1">{data.addressFr}</span>
            </div>
            <div className="grid grid-cols-2 gap-6 items-end">
              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap">Profession :</span>
                <span className="dotted-fill flex-1">{data.professionFr}</span>
              </div>
              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap">N° CNIE :</span>
                <span className="dotted-fill flex-1 font-mono-tabular">{data.cnie}</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="mb-6">
            <div className="mb-2.5 text-[11px]">
              <span className="font-bold underline">Catégorie de permis de conduire visée :</span>{' '}
              (cocher la catégorie)
            </div>
            <CategoryTable data={data} />
          </div>

          {/* EXAMEN MEDICAL */}
          <div className="font-bold text-[13px] mb-3">EXAMEN MEDICAL</div>
          <div className="space-y-2.5 text-[11px] mb-5">
            <div className="flex items-end gap-1.5">
              <span>Date de l&apos;examen :</span>
              <span className="dotted-fill w-[40px] text-center font-mono-tabular">{dayPart}</span>
              <span>/</span>
              <span className="dotted-fill w-[40px] text-center font-mono-tabular">{monthPart}</span>
              <span>/</span>
              <span className="dotted-fill w-[58px] text-center font-mono-tabular">{yearPart}</span>
            </div>
            <div className="flex items-end gap-8">
              <div className="flex items-end gap-1.5">
                <span>Poids :</span>
                <span className="dotted-fill w-[75px] text-center font-mono-tabular">
                  {data.weightKg}
                </span>
                <span>Kg</span>
              </div>
              <div className="flex items-end gap-1.5">
                <span>Taille :</span>
                <span className="dotted-fill w-[75px] text-center font-mono-tabular">
                  {data.heightCm}
                </span>
                <span>cm</span>
              </div>
            </div>
          </div>

          {/* 1- Examen général */}
          <div className="mb-5 text-[11px]">
            <div className="font-bold mb-1.5">1- Examen général :</div>
            <div className="pl-2 space-y-1">
              <div>- Etat général</div>
              <div>- Aspect morphologique : marche, ballottement des membres supérieurs</div>
            </div>
          </div>

          {/* 2- Anamnèse */}
          <div className="text-[11px]">
            <div className="font-bold mb-1.5">2- Anamnèse :</div>
            <div className="space-y-1 mb-4">
              <div>À la recherche de notion de :</div>
              <div className="pl-2">- Vertiges, épilepsie, céphalées, bourdonnements d&apos;oreille,</div>
              <div className="pl-2">- Problème auditif,</div>
              <div className="pl-2">- Troubles de la vision,</div>
              <div className="pl-2">- Angor, dyspnée, notion de crise d&apos;asthme,</div>
              <div className="pl-2">- Antécédents psychiatriques, insomnie, anorexie,</div>
              <div className="pl-2">- Antécédents de traumatismes, traumatismes crâniens,</div>
              <div className="pl-2">- Polyurie, polydipsie ... etc.</div>
            </div>
            <div className="space-y-1.5">
              <div className="dotted-line-row">{data.hasDisease ? data.diseases : data.notes}</div>
              <div className="dotted-line-row" />
              <div className="dotted-line-row" />
              <div className="dotted-line-row" />
            </div>
          </div>
        </section>
      )}

      {/* ==================== PAGE 4: EXAMENS SPECIALISES (3 - 6) ==================== */}
      {showP3to6 && (
        <section className="dossier-sheet" dir="ltr">
          {/* 3- Examen ophtalmologique */}
          <div className="mb-5">
            <div className="font-bold text-[11.5px] mb-2">3- Examen ophtalmologique :</div>
            <table className="dossier-table text-[11px] mb-3">
              <thead>
                <tr>
                  <th style={{ width: '26%' }}>Examen</th>
                  <th style={{ width: '20%' }}>Résultats</th>
                  <th style={{ width: '54%' }}>Observations</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Clinique</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
                <tr>
                  <td>Vision des couleurs</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
              </tbody>
            </table>
            <div className="pl-6 text-[11px] space-y-1.5">
              <div>Acuité visuelle avec correction :</div>
              <div className="pl-5">
                . De loin : OD ............/10 et OG ............/10
              </div>
              <div className="pl-5">
                - De près : OD ............/10 et OG ............/10
              </div>
            </div>
          </div>

          {/* 4- Examen auditif */}
          <div className="mb-5">
            <div className="font-bold text-[11.5px] mb-2">4- Examen auditif :</div>
            <table className="dossier-table text-[11px] mb-2">
              <thead>
                <tr>
                  <th style={{ width: '26%' }}>Examen</th>
                  <th style={{ width: '20%' }}>Résultats</th>
                  <th style={{ width: '54%' }}>Observations</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Acuité auditive</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
                <tr>
                  <td>Clinique</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
              </tbody>
            </table>
            <div className="italic text-[9.5px]">
              Audition : voix chuchotée au-delà de 1 mètre, voix haute à 5 mètres en cachant la
              bouche pour éviter la lecture sur les lèvres.
            </div>
          </div>

          {/* 5- Auscultation cardio-respiratoire */}
          <div className="mb-5">
            <div className="font-bold text-[11.5px] mb-2">5- Auscultation cardio-respiratoire :</div>
            <table className="dossier-table text-[11px]">
              <thead>
                <tr>
                  <th style={{ width: '26%' }}>Examen</th>
                  <th style={{ width: '20%' }}>Résultats</th>
                  <th style={{ width: '54%' }}>Observations</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Auscultation</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
                <tr>
                  <td>TA</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
                <tr>
                  <td>Pouls</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 6- Examen de locomotion */}
          <div>
            <div className="font-bold text-[11.5px] mb-2">
              6- Examen de locomotion (membres supérieurs et inférieurs) :
            </div>
            <table className="dossier-table text-[11px]">
              <thead>
                <tr>
                  <th style={{ width: '26%' }}>Examen</th>
                  <th style={{ width: '20%' }}>Résultats</th>
                  <th style={{ width: '54%' }}>Observations</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Membres supérieurs</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
                <tr>
                  <td>Membres inférieurs</td>
                  <td><DottedLines count={2} /></td>
                  <td><DottedLines count={2} /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ==================== PAGE 5: AVIS MEDICAL SPECIALISE ==================== */}
      {showP3to6 && (
        <section className="dossier-sheet" dir="ltr">
          <div className="mb-8">
            <div className="font-bold text-[11.5px] mb-2.5">AVIS MEDICAL SPECIALISE</div>
            <table className="dossier-table text-[11px]">
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>Avis demandé</th>
                  <th style={{ width: '28%' }}>Résultats</th>
                  <th style={{ width: '42%' }}>Observations</th>
                </tr>
              </thead>
              <tbody>
                {[0, 1, 2].map((row) => (
                  <tr key={row}>
                    <td className="py-2"><DottedLines count={4} /></td>
                    <td className="py-2"><DottedLines count={4} /></td>
                    <td className="py-2"><DottedLines count={4} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <div className="font-bold text-[11.5px] mb-2.5">
              EXAMENS COMPLEMENTAIRES DEMANDES
            </div>
            <table className="dossier-table text-[11px]">
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>Examen demandé</th>
                  <th style={{ width: '28%' }}>Résultats</th>
                  <th style={{ width: '42%' }}>Observations</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-2"><DottedLines count={4} /></td>
                  <td className="py-2"><DottedLines count={4} /></td>
                  <td className="py-2"><DottedLines count={4} /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ==================== PAGE 6: CONCLUSIONS MEDICALES ==================== */}
      {showP3to6 && (
        <section className="dossier-sheet" dir="ltr">
          <div className="font-bold text-[12px] mb-2">CONCLUSIONS MEDICALES</div>
          <p className="text-[10px] font-bold leading-snug mb-6">
            (Se référer à la liste des affections incompatibles avec l&apos;obtention du permis de
            conduire et décider en conséquence en cochant une des cases ci-après)
          </p>

          <div className="space-y-6 text-[11px] mb-10">
            <div>
              <div className="flex items-start gap-2">
                <span className="dossier-checkbox mt-0.5">
                  {data.aptitudeStatus === 'without_restrictions' ? '✕' : ''}
                </span>
                <span>
                  <strong>APTE</strong> sans restrictions à la conduite d&apos;un véhicule à moteur
                  de la ou des catégories demandées suivantes :
                </span>
              </div>
              <div className="dotted-line-row mt-1.5 ml-5">
                {data.aptitudeStatus === 'without_restrictions' ? categoryText : ''}
              </div>
            </div>

            <div>
              <div className="flex items-start gap-2">
                <span className="dossier-checkbox mt-0.5">
                  {data.aptitudeStatus === 'with_restrictions' ? '✕' : ''}
                </span>
                <span>
                  <strong>APTE</strong> à la conduite d&apos;un véhicule à moteur de la ou des
                  catégories demandées suivantes :
                </span>
              </div>
              <div className="dotted-line-row mt-1.5 ml-5">
                {data.aptitudeStatus === 'with_restrictions' ? categoryText : ''}
              </div>

              <div className="mt-3 ml-5">
                <span className="font-bold underline">avec les restrictions ou conditions</span>{' '}
                (limitation de la durée, appareillage ou aménagements) :
                <div className="space-y-1.5 mt-2 ml-6">
                  <div className="flex items-end gap-2">
                    <span>*</span>
                    <span className="dotted-fill flex-1">
                      {data.aptitudeStatus === 'with_restrictions' ? data.restriction1 : ''}
                    </span>
                  </div>
                  <div className="flex items-end gap-2">
                    <span>*</span>
                    <span className="dotted-fill flex-1">
                      {data.aptitudeStatus === 'with_restrictions' ? data.restriction2 : ''}
                    </span>
                  </div>
                  <div className="flex items-end gap-2">
                    <span>*</span>
                    <span className="dotted-fill flex-1">
                      {data.aptitudeStatus === 'with_restrictions' ? data.restriction3 : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-end gap-1.5 text-[11px] mb-8">
            <span>Fait à</span>
            <span className="dotted-fill w-[180px] text-center">{data.declarationCityFr}</span>
            <span>, le</span>
            <span className="dotted-fill w-[130px] text-center font-mono-tabular">
              {data.declarationDate}
            </span>
          </div>

          <div className="flex justify-between items-start text-[11px] mt-6">
            <div className="font-bold">Médecin signataire :</div>
            <div className="w-[240px] space-y-4">
              <div className="flex items-end gap-1.5">
                <span>Dr</span>
                <span className="dotted-fill flex-1">{data.doctorName}</span>
              </div>
              <div className="text-right italic pr-2">Signature et cachet</div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== DOCUMENT 2: DEMANDE D'EXAMEN NARSA (1 PAGE) ==================== */}
      {showDemande && <DemandeNarsaPage data={data} portraitUrl={portraitUrl} />}

      {/* ==================== DOCUMENT 3: DOSSIER D'EXAMEN NARSA (3 PAGES) ==================== */}
      {showExamen && <DossierExamenPages data={data} />}
    </div>
  );
}
