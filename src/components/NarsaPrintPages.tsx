import type { CandidateFormData } from '../types.ts';
import { formatCategorySummary } from '../lib/validation.ts';

const EXTENSION_CATEGORIES = ['A1', 'A', 'B', 'C', 'D', 'E(B)', 'E(C)', 'E(D)'] as const;

function renderCheckbox(checked: boolean) {
  return (
    <span className="dossier-checkbox" aria-hidden="true">
      {checked ? '✕' : ''}
    </span>
  );
}

/**
 * Document 2: DEMANDE DE PASSAGE D'EXAMEN DU PERMIS DE CONDUIRE (NARSA) — 1 A4 page
 */
export function DemandeNarsaPage({
  data,
  portraitUrl,
}: {
  data: CandidateFormData;
  portraitUrl: string | null;
}) {
  const isExtension = data.requestType === 'extension' || Boolean(data.drivingLicenseNumber.trim());
  const nationalityText = data.nationality.trim() || 'Marocaine';
  const nationalityDisplay =
    nationalityText.toLowerCase() === 'marocaine' ? 'Marocaine / مغربية' : nationalityText;
  const birthLineFr = [data.birthDate, data.birthPlaceFr ? `à ${data.birthPlaceFr}` : '']
    .filter(Boolean)
    .join(' ');
  const birthLineAr = [data.birthDate, data.birthPlaceAr ? `بـ ${data.birthPlaceAr}` : '']
    .filter(Boolean)
    .join(' ');

  return (
    <section className="dossier-sheet flex flex-col justify-between">
      <div>
        {/* Official Logos Header */}
        <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-black/20">
          <div className="w-[40%] flex justify-start">
            <img
              src="/assets/narsa/demande_logo_2.png"
              alt="NARSA"
              className="h-[15mm] w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="w-[20%] flex justify-center">
            <img
              src="/assets/narsa/dossier_image1.png"
              alt="Royaume du Maroc"
              className="h-[18mm] w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="w-[40%] text-right dossier-sheet-ar text-[9.5px] leading-tight" dir="rtl">
            <div className="font-bold">المملكة المغربية</div>
            <div>وزارة النقل واللوجيستيك</div>
            <div>الوكالة الوطنية للسلامة الطرقية</div>
          </div>
        </div>

        {/* Title + Photo Box */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex-1 text-center pt-3">
            <div className="text-[13.5px] font-bold tracking-tight" dir="ltr">
              DEMANDE DE PASSAGE D&apos;EXAMEN DU PERMIS DE CONDUIRE
            </div>
            <div className="dossier-sheet-ar text-[14.5px] font-bold mt-1" dir="rtl">
              طلب اجتياز امتحان رخصة السياقة
            </div>
          </div>

          <div className="w-[35mm] h-[45mm] border-[1.2px] border-black flex flex-col items-center justify-center text-center overflow-hidden shrink-0">
            {portraitUrl ? (
              <img
                src={portraitUrl}
                alt="Photo du demandeur"
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <span className="font-bold text-[11px]">Photo</span>
                <span className="text-[9.5px] mt-0.5">(3,5 x 4,5 cm)</span>
              </>
            )}
          </div>
        </div>

        {/* Section 1: Informations sur le demandeur */}
        <table className="dossier-table mb-0.5 text-[11px]">
          <tbody>
            <tr className="bg-[#EEF2F6]">
              <td className="font-bold py-1.5 px-3" style={{ width: '50%' }} dir="ltr">
                1. Informations sur le demandeur
              </td>
              <td
                className="font-bold dossier-sheet-ar text-right py-1.5 px-3"
                style={{ width: '50%' }}
                dir="rtl"
              >
                معلومات حول صاحب الطلب
              </td>
            </tr>
          </tbody>
        </table>

        <table className="dossier-table mb-5 text-[11px]">
          <tbody>
            <tr>
              <td className="font-semibold py-2.5 px-2.5" style={{ width: '22%' }} dir="ltr">
                Prénom
              </td>
              <td className="text-center py-2.5 px-2" style={{ width: '56%' }}>
                <div className="font-semibold text-[#0b2545] text-[12px]" dir="ltr">
                  {data.firstNameFr}
                </div>
                {data.firstNameAr && (
                  <div className="dossier-sheet-ar font-semibold text-[#0b2545] text-[12px] mt-0.5" dir="rtl">
                    {data.firstNameAr}
                  </div>
                )}
              </td>
              <td className="font-semibold dossier-sheet-ar text-right py-2.5 px-2.5" style={{ width: '22%' }} dir="rtl">
                الاسم الشخصي
              </td>
            </tr>
            <tr>
              <td className="font-semibold py-2.5 px-2.5" dir="ltr">
                Nom
              </td>
              <td className="text-center py-2.5 px-2">
                <div className="font-semibold text-[#0b2545] text-[12px]" dir="ltr">
                  {data.lastNameFr}
                </div>
                {data.lastNameAr && (
                  <div className="dossier-sheet-ar font-semibold text-[#0b2545] text-[12px] mt-0.5" dir="rtl">
                    {data.lastNameAr}
                  </div>
                )}
              </td>
              <td className="font-semibold dossier-sheet-ar text-right py-2.5 px-2.5" dir="rtl">
                الاسم العائلي
              </td>
            </tr>
            <tr>
              <td className="font-semibold py-2.5 px-2.5" dir="ltr">
                CNIE
              </td>
              <td className="text-center py-2.5 px-2 font-mono-tabular font-semibold text-[#0b2545] text-[12.5px]" dir="ltr">
                {data.cnie}
              </td>
              <td className="font-semibold dossier-sheet-ar text-right py-2.5 px-2.5" dir="rtl">
                ب.و.ت.إ
              </td>
            </tr>
            <tr>
              <td className="font-semibold py-2.5 px-2.5" dir="ltr">
                Nationalité
              </td>
              <td className="text-center py-2.5 px-2 font-semibold text-[#0b2545] text-[11.5px]">
                {nationalityDisplay}
              </td>
              <td className="font-semibold dossier-sheet-ar text-right py-2.5 px-2.5" dir="rtl">
                الجنسية
              </td>
            </tr>
            <tr>
              <td className="font-semibold py-2.5 px-2.5" dir="ltr">
                Né(e) le / à
              </td>
              <td className="text-center py-2.5 px-2">
                <div className="font-semibold text-[#0b2545] text-[11.5px]" dir="ltr">
                  {birthLineFr}
                </div>
                {data.birthPlaceAr && (
                  <div className="dossier-sheet-ar font-semibold text-[#0b2545] text-[11px] mt-0.5" dir="rtl">
                    {birthLineAr}
                  </div>
                )}
              </td>
              <td className="font-semibold dossier-sheet-ar text-right py-2.5 px-2.5" dir="rtl">
                المزداد(ة) بتاريخ و في
              </td>
            </tr>
            <tr>
              <td className="font-semibold py-3 px-2.5" dir="ltr">
                Résidant à
              </td>
              <td className="text-center py-3 px-2">
                <div className="font-semibold text-[#0b2545] text-[11px] leading-snug" dir="ltr">
                  {data.addressFr}
                </div>
                {data.addressAr && (
                  <div className="dossier-sheet-ar font-semibold text-[#0b2545] text-[11px] leading-snug mt-0.5" dir="rtl">
                    {data.addressAr}
                  </div>
                )}
              </td>
              <td className="font-semibold dossier-sheet-ar text-right py-3 px-2.5" dir="rtl">
                القاطن(ة) بـ
              </td>
            </tr>
          </tbody>
        </table>

        {/* Section 2: Permis de conduire (en cas d'extension) */}
        <table className="dossier-table mb-0.5 text-[11px]">
          <tbody>
            <tr className="bg-[#EEF2F6]">
              <td className="font-bold py-1.5 px-3" style={{ width: '50%' }} dir="ltr">
                2. Permis de conduire (en cas d&apos;extension)
              </td>
              <td
                className="font-bold dossier-sheet-ar text-right py-1.5 px-3"
                style={{ width: '50%' }}
                dir="rtl"
              >
                معلومات حول رخصة السياقة في حالة التمديد
              </td>
            </tr>
          </tbody>
        </table>

        <table className="dossier-table mb-0.5 text-[11px]">
          <tbody>
            <tr>
              <td className="font-semibold py-2 px-2.5" style={{ width: '28%' }} dir="ltr">
                Permis de conduire N° :
              </td>
              <td
                className="text-center py-2 px-2 font-mono-tabular font-semibold text-[#0b2545] text-[12px]"
                style={{ width: '44%' }}
                dir="ltr"
              >
                {isExtension ? data.drivingLicenseNumber : ''}
              </td>
              <td
                className="font-semibold dossier-sheet-ar text-right py-2 px-2.5"
                style={{ width: '28%' }}
                dir="rtl"
              >
                رخصة السياقة عدد :
              </td>
            </tr>
          </tbody>
        </table>

        <table className="dossier-table mb-5 text-[10px]" dir="ltr">
          <tbody>
            <tr>
              <td className="font-semibold py-2 px-2" style={{ width: '28%' }}>
                Catégorie / <span className="dossier-sheet-ar">الصنف</span>
              </td>
              {EXTENSION_CATEGORIES.map((cat) => {
                const checked = isExtension && data.existingLicenseCategory === cat;
                return (
                  <td key={cat} className="text-center py-2 px-1" style={{ width: '9%' }}>
                    <div className="inline-flex items-center justify-center gap-1">
                      {renderCheckbox(checked)}
                      <span className="font-semibold text-[9.5px]">{cat}</span>
                    </div>
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="font-semibold py-2.5 px-2">
                Lieu de délivrance / <span className="dossier-sheet-ar">مكان التسليم</span>
              </td>
              {EXTENSION_CATEGORIES.map((cat) => {
                const active = isExtension && data.existingLicenseCategory === cat;
                return (
                  <td
                    key={cat}
                    className="text-center py-2.5 px-0.5 text-[8.5px] font-semibold text-[#0b2545]"
                  >
                    {active ? data.existingLicensePlace : ''}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="font-semibold py-2.5 px-2">
                Date de délivrance / <span className="dossier-sheet-ar">تاريخ التسليم</span>
              </td>
              {EXTENSION_CATEGORIES.map((cat) => {
                const active = isExtension && data.existingLicenseCategory === cat;
                return (
                  <td
                    key={cat}
                    className="text-center py-2.5 px-0.5 text-[8px] font-mono-tabular font-semibold text-[#0b2545]"
                  >
                    {active ? data.existingLicenseDate : ''}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>

        {/* Candidate Signature */}
        <table className="dossier-table mb-5 text-[11px]">
          <tbody>
            <tr>
              <td className="font-semibold py-6 px-3 align-top" style={{ width: '30%' }} dir="ltr">
                Signature du demandeur :
              </td>
              <td className="py-6 px-3" style={{ width: '40%' }} />
              <td
                className="font-semibold dossier-sheet-ar text-right py-6 px-3 align-top"
                style={{ width: '30%' }}
                dir="rtl"
              >
                توقيع صاحب الطلب :
              </td>
            </tr>
          </tbody>
        </table>

        {/* Cadre réservé au paiement des droits de timbres et taxes */}
        <table className="dossier-table text-[11px]">
          <tbody>
            <tr className="bg-[#EEF2F6]">
              <td className="font-bold py-1.5 px-3" style={{ width: '56%' }} dir="ltr">
                Cadre réservé au paiement des droits de timbres et taxes
              </td>
              <td
                className="font-bold dossier-sheet-ar text-right py-1.5 px-3"
                style={{ width: '44%' }}
                dir="rtl"
              >
                إطار خاص بأداء واجبات التنبر والرسوم
              </td>
            </tr>
            <tr>
              <td colSpan={2} style={{ height: '58mm' }} />
            </tr>
          </tbody>
        </table>
      </div>

      {/* Subtle footer line with phone / category hint for office tracking */}
      <div className="flex justify-between items-center text-[9px] text-black/60 pt-2" dir="ltr">
        <span>Catégorie demandée : {formatCategorySummary(data.categories) || '—'}</span>
        <span className="font-mono-tabular">
          {data.declarationCityFr ? `Fait à ${data.declarationCityFr}` : ''}
          {data.declarationDate ? ` · ${data.declarationDate}` : ''}
        </span>
      </div>
    </section>
  );
}

/**
 * Reusable PV (Procès Verbal) table matching Dossier_examen_permis_conduire verbatim
 */
function ProcesVerbalPage({
  title,
  data,
}: {
  title: string;
  data: CandidateFormData;
}) {
  const categoryText = formatCategorySummary(data.categories);

  const verificationRows = [
    "Constatation de l'état du véhicule",
    'Vérification des organes de sécurité',
    'Installation au poste de conduite',
    'Reconnaissance des commandes et des accessoires',
    'Essayage pratique des freins',
  ];

  const manoeuvreRows: { label: string; cats: string }[] = [
    { label: 'Stationnement entre créneaux', cats: '(B,C,D)' },
    { label: 'Marche arrière en ligne droite', cats: '(B,C,D,E)' },
    { label: 'Demi-tour', cats: '(B,C,D)' },
    { label: 'Entrée en garage', cats: '(B,C,D)' },
    { label: 'Rangement le long du trottoir', cats: '(D,E)' },
    { label: 'Dételage et attelage', cats: '(E)' },
    { label: 'Epreuve de maniabilité', cats: '(A1,A)' },
  ];

  const circulationRows = [
    'Utilisation des commandes et accessoires',
    'Espacement (Longitude et Transversal)',
    'Position sur la chaussée',
    'Croisement',
    'Dépassement',
    'Virage',
    'Allure',
    'Démarrage en côte',
    "Franchissement d'intersection",
    'Respect de la signalisation',
    'Arrêt et stationnement',
  ];

  return (
    <section className="dossier-sheet" dir="ltr" style={{ padding: '11mm 13mm 10mm 13mm' }}>
      {/* Top Reference Row */}
      <div className="flex justify-between items-end gap-6 text-[10.5px] mb-3">
        <div className="flex items-end gap-1.5 flex-1">
          <span className="whitespace-nowrap font-medium">Référence Web :</span>
          <span className="dotted-fill flex-1 font-mono-tabular">{data.webReference}</span>
        </div>
        <div className="flex items-end gap-1.5 w-[44%]">
          <span className="whitespace-nowrap font-medium">Date de l&apos;examen :</span>
          <span className="dotted-fill flex-1" />
        </div>
      </div>

      {/* PV Table */}
      <table className="dossier-table text-[9.5px]" style={{ lineHeight: 1.25 }}>
        <tbody>
          <tr className="bg-[#EEF2F6]">
            <th colSpan={5} className="text-center font-bold text-[11.5px] py-1.5 tracking-wide">
              {title}
            </th>
          </tr>

          {/* EXAMEN THEORIQUE */}
          <tr className="bg-[#F8FAFC] font-bold">
            <td style={{ width: '21%' }} className="py-1 px-2">
              EXAMEN THEORIQUE
            </td>
            <td colSpan={2} style={{ width: '43%' }} className="py-1 px-2">
              En date du :
            </td>
            <td colSpan={2} style={{ width: '36%' }} className="text-center py-1 px-2">
              Résultat de l&apos;examen
            </td>
          </tr>
          <tr>
            <td rowSpan={2} className="align-top py-2 px-2">
              <div className="text-[9px] text-black/70">Observations :</div>
            </td>
            <td colSpan={2} rowSpan={2} className="py-1.5 px-2 align-top space-y-1">
              <div>
                Pour la catégorie :{' '}
                <strong className="text-[#0b2545]">{categoryText}</strong>
              </div>
              <div>Nom et signature du superviseur :</div>
              <div className="pt-2">
                CNIE :{' '}
                <strong className="font-mono-tabular text-[#0b2545]">{data.cnie}</strong>
                <span className="text-[8.5px] text-black/70">
                  {' '}(Signature et empreinte du candidat)
                </span>
              </div>
            </td>
            <td className="text-center font-semibold py-1">Apte</td>
            <td className="text-center font-semibold py-1">Inapte</td>
          </tr>
          <tr>
            <td className="h-[34px] text-center" />
            <td className="h-[34px] text-center" />
          </tr>

          {/* EXAMEN PRATIQUE */}
          <tr className="bg-[#F8FAFC] font-bold">
            <td className="py-1 px-2">EXAMEN PRATIQUE</td>
            <td colSpan={2} className="py-1 px-2">
              En date du :
            </td>
            <td className="text-center py-1 px-2">Résultat par étape</td>
            <td className="text-center py-1 px-2">Nom et signature de l&apos;examinateur</td>
          </tr>

          {/* Group 1: Vérification de départ */}
          {verificationRows.map((label, idx) => (
            <tr key={`v-${idx}`}>
              {idx === 0 && (
                <td rowSpan={verificationRows.length} className="font-semibold text-center bg-[#FBFDFF]">
                  Vérification de départ
                </td>
              )}
              <td colSpan={2} className="py-[3.5px] px-2">
                {label}
              </td>
              <td className="text-center text-[8.5px] text-black/75 py-[3.5px] px-1">
                {idx === 0 ? 'Apte / Inapte' : ''}
              </td>
              {idx === 0 && <td rowSpan={verificationRows.length} />}
            </tr>
          ))}

          {/* Group 2: Manoeuvre hors circulation */}
          {manoeuvreRows.map((item, idx) => (
            <tr key={`m-${idx}`}>
              {idx === 0 && (
                <td rowSpan={manoeuvreRows.length} className="font-semibold text-center bg-[#FBFDFF]">
                  Manœuvre hors circulation
                </td>
              )}
              <td className="py-[3.5px] px-2" style={{ width: '34%' }}>
                {item.label}
              </td>
              <td className="text-center text-[8.5px] whitespace-nowrap py-[3.5px] px-1" style={{ width: '9%' }}>
                {item.cats}
              </td>
              <td className="text-center text-[8.5px] text-black/75 py-[3.5px] px-1">
                {idx === 0 ? 'Apte / Inapte' : ''}
              </td>
              {idx === 0 && <td rowSpan={manoeuvreRows.length} />}
            </tr>
          ))}

          {/* Group 3: Epreuve de circulation */}
          {circulationRows.map((label, idx) => (
            <tr key={`c-${idx}`}>
              {idx === 0 && (
                <td rowSpan={circulationRows.length} className="font-semibold text-center bg-[#FBFDFF]">
                  Epreuve de circulation
                </td>
              )}
              <td colSpan={2} className="py-[3.5px] px-2">
                {label}
              </td>
              <td className="text-center text-[8.5px] text-black/75 py-[3.5px] px-1">
                {idx === 0 ? 'Apte / Inapte' : ''}
              </td>
              {idx === 0 && <td rowSpan={circulationRows.length} />}
            </tr>
          ))}

          {/* Bottom Practical & Global Results */}
          <tr>
            <td colSpan={2} className="py-2 px-2">
              Véhicule de l&apos;examen N° : <span className="dotted-fill w-[95px]" />
            </td>
            <td rowSpan={2} className="font-bold text-center text-[9px] py-2 px-1 bg-[#F8FAFC]">
              RESULTAT DE L&apos;EXAMEN PRATIQUE
            </td>
            <td className="text-center font-semibold py-1">Apte</td>
            <td className="text-center font-semibold py-1">Inapte</td>
          </tr>
          <tr>
            <td colSpan={2} className="py-2 px-2">
              CAP Moniteur : <span className="dotted-fill w-[110px]" />
            </td>
            <td className="h-[24px]" />
            <td className="h-[24px]" />
          </tr>
          <tr>
            <td colSpan={2} className="py-2 px-2 text-[9px]">
              Signature et empreinte du candidat
              <div className="h-[22px]" />
            </td>
            <td className="font-bold text-center text-[9px] bg-[#EEF2F6]">
              RESULTAT GLOBAL DE L&apos;EXAMEN
            </td>
            <td className="text-center align-top py-1">
              <div className="font-semibold text-[9px]">Apte / Inapte</div>
              <div className="h-[18px]" />
            </td>
            <td className="align-top py-1 px-2">
              <div className="text-[9px]">Pour la catégorie :</div>
              <div className="font-bold text-[#0b2545] text-[10px] mt-1">{categoryText}</div>
            </td>
          </tr>
          <tr>
            <td colSpan={5} className="py-2 px-3 text-right h-[46px] align-top font-semibold text-[9.5px]">
              Signature du Chef du Centre d&apos;Immatriculation
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

/**
 * Document 3: Dossier d'Examen de Permis de Conduire (3 A4 pages)
 */
export function DossierExamenPages({ data }: { data: CandidateFormData }) {
  const fullNameFr = [data.lastNameFr, data.firstNameFr].filter(Boolean).join(' ');
  const fullNameAr = [data.lastNameAr, data.firstNameAr].filter(Boolean).join(' ');
  const categoryText = formatCategorySummary(data.categories);
  const isExtension = data.requestType === 'extension' || Boolean(data.drivingLicenseNumber.trim());
  const dossierNum = [data.orderNumber, data.orderYear].filter(Boolean).join(' / ');

  const trackingOps = [
    'Réception du dossier',
    'Prise de photo et signature',
    'Casier conducteur',
    'Saisie des données',
    'Contrôle du dossier',
    'Validation du dossier',
  ];

  return (
    <>
      {/* Page 1: Cover & Suivi du dossier administratif */}
      <section className="dossier-sheet flex flex-col justify-between">
        <div>
          {/* Official 3-Column Header */}
          <div className="grid grid-cols-3 items-center gap-3 pb-4 mb-6 border-b border-black/30">
            <div className="text-[9.5px] leading-snug font-semibold" dir="ltr">
              <div>Royaume du Maroc</div>
              <div>Ministère du Transport et de la Logistique</div>
              <div>Agence Nationale de la Sécurité Routière</div>
            </div>
            <div className="flex justify-center">
              <img
                src="/assets/narsa/dossier_image1.png"
                alt="Royaume du Maroc"
                className="h-[21mm] w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="dossier-sheet-ar text-[10px] leading-snug font-semibold text-right" dir="rtl">
              <div>المملكة المغربية</div>
              <div>وزارة النقل واللوجيستيك</div>
              <div>الوكالة الوطنية للسلامة الطرقية</div>
            </div>
          </div>

          {/* Document Title */}
          <div className="text-center border-[1.4px] border-black py-3 px-4 mb-8 bg-[#F8FAFC]" dir="ltr">
            <div className="text-[16px] font-bold tracking-tight">
              Dossier d&apos;Examen de Permis de Conduire
            </div>
          </div>

          {/* Informations du candidat */}
          <div className="mb-9" dir="ltr">
            <div className="font-bold text-[12.5px] underline mb-4">Informations du candidat</div>
            <div className="space-y-4 text-[11.5px]">
              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap font-medium">Nom et prénom :</span>
                <span className="dotted-fill flex-1">
                  {fullNameFr}
                  {fullNameAr ? `  —  ${fullNameAr}` : ''}
                </span>
              </div>

              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap font-medium">CNIE :</span>
                <span className="dotted-fill w-[160px] font-mono-tabular">{data.cnie}</span>
                <span className="whitespace-nowrap font-medium ml-4">Téléphone :</span>
                <span className="dotted-fill flex-1 font-mono-tabular">{data.phone}</span>
              </div>

              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap font-medium">Référence Web :</span>
                <span className="dotted-fill flex-1 font-mono-tabular">{data.webReference}</span>
              </div>

              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap font-medium">Catégorie demandée :</span>
                <span className="dotted-fill flex-1">{categoryText}</span>
              </div>

              <div className="flex items-center gap-6 py-1">
                <span className="font-medium whitespace-nowrap">Type de demande :</span>
                <span className="inline-flex items-center gap-2">
                  {renderCheckbox(!isExtension)}
                  <span>Première délivrance</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  {renderCheckbox(isExtension)}
                  <span>Extension</span>
                </span>
              </div>

              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap font-medium">Numéro de Permis :</span>
                <span className="dotted-fill flex-1 font-mono-tabular">
                  {isExtension ? data.drivingLicenseNumber : ''}
                </span>
              </div>

              <div className="flex items-end gap-2">
                <span className="whitespace-nowrap font-medium">Date de saisie :</span>
                <span className="dotted-fill flex-1 font-mono-tabular">{data.declarationDate}</span>
              </div>
            </div>
          </div>

          {/* SUIVI DU DOSSIER ADMINISTRATIF */}
          <div dir="ltr">
            <div className="font-bold text-[12.5px] underline mb-3">
              SUIVI DU DOSSIER ADMINISTRATIF
            </div>
            <div className="flex items-end gap-2 text-[11.5px] mb-4">
              <span className="whitespace-nowrap font-medium">Numéro de dossier :</span>
              <span className="dotted-fill w-[240px] font-mono-tabular">{dossierNum}</span>
            </div>

            <table className="dossier-table text-[10.5px]">
              <thead>
                <tr className="bg-[#EEF2F6]">
                  <th style={{ width: '28%' }}>Opération</th>
                  <th style={{ width: '14%' }}>Date</th>
                  <th style={{ width: '22%' }}>Nom et prénom</th>
                  <th style={{ width: '18%' }}>Cachet et signature</th>
                  <th style={{ width: '18%' }}>Observations</th>
                </tr>
              </thead>
              <tbody>
                {trackingOps.map((op) => (
                  <tr key={op}>
                    <td className="font-medium py-5 px-2.5">{op}</td>
                    <td className="py-5 px-2" />
                    <td className="py-5 px-2" />
                    <td className="py-5 px-2" />
                    <td className="py-5 px-2" />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-between items-center text-[9.5px] text-black/60 pt-3" dir="ltr">
          <span>Agence Nationale de la Sécurité Routière (NARSA)</span>
          <span>Dossier administratif — 1 / 3</span>
        </div>
      </section>

      {/* Page 2: Procès Verbal du Premier Examen */}
      <ProcesVerbalPage title="PROCES VERBAL DU PREMIER EXAMEN" data={data} />

      {/* Page 3: Procès Verbal du Deuxième Examen */}
      <ProcesVerbalPage title="PROCES VERBAL DU DEUXIEME EXAMEN" data={data} />
    </>
  );
}
