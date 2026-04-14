import { useState, useRef, useEffect } from 'react';
import { getMedicalCard, saveMedicalCard } from '../utils/storage';
import { translateText } from '../utils/translate';
import { getLangByCode } from '../data/languages';
import html2canvas from 'html2canvas';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

const FIELDS = [
  { key: 'fullName', label: 'Full Name', labelEs: 'Nombre Completo', type: 'text', placeholder: 'Your full name' },
  { key: 'dob', label: 'Date of Birth', labelEs: 'Fecha de Nacimiento', type: 'date' },
  { key: 'bloodType', label: 'Blood Type', labelEs: 'Tipo de Sangre', type: 'select', options: BLOOD_TYPES },
  { key: 'allergies', label: 'Known Allergies', labelEs: 'Alergias Conocidas', type: 'textarea', placeholder: 'e.g., Penicillin, peanuts' },
  { key: 'medications', label: 'Current Medications', labelEs: 'Medicamentos Actuales', type: 'textarea', placeholder: 'List medications and doses' },
  { key: 'emergencyName', label: 'Emergency Contact Name', labelEs: 'Contacto de Emergencia', type: 'text', placeholder: 'Contact name' },
  { key: 'emergencyPhone', label: 'Emergency Contact Phone', labelEs: 'Teléfono de Emergencia', type: 'tel', placeholder: '+1 (555) 000-0000' },
  { key: 'doctorName', label: 'Primary Doctor', labelEs: 'Médico Principal', type: 'text', placeholder: 'Dr. Name' },
  { key: 'insurance', label: 'Insurance Provider (Optional)', labelEs: 'Proveedor de Seguro', type: 'text', placeholder: 'Insurance company name' },
  { key: 'language', label: 'Language Spoken', labelEs: 'Idioma que Habla', type: 'text', placeholder: 'e.g., Spanish' },
];

export default function MedicalCard({ langCode = 'es', onBack }) {
  const langObj = getLangByCode(langCode);
  const [formData, setFormData] = useState(() => getMedicalCard());
  const [cardGenerated, setCardGenerated] = useState(false);
  const [translatedCard, setTranslatedCard] = useState({});
  const [isTranslating, setIsTranslating] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const cardRef = useRef(null);

  const handleChange = (key, value) => {
    const updated = { ...formData, [key]: value };
    setFormData(updated);
    saveMedicalCard(updated);
  };

  const handleSave = () => {
    saveMedicalCard(formData);
    setSaveMsg('Saved ✓');
    setTimeout(() => setSaveMsg(''), 2000);
  };

  const handleGenerate = async () => {
    setIsTranslating(true);
    const translated = {};
    for (const field of FIELDS) {
      const val = formData[field.key];
      if (val && field.type !== 'select' && field.type !== 'date' && field.type !== 'tel') {
        try {
          translated[field.key] = await translateText(val, langCode === 'en' ? 'es' : langCode, 'en');
        } catch {
          translated[field.key] = val;
        }
      } else {
        translated[field.key] = val || '';
      }
    }
    setTranslatedCard(translated);
    setIsTranslating(false);
    setCardGenerated(true);
  };

  const handlePrint = () => window.print();

  const handleSaveImage = async () => {
    if (!cardRef.current) return;
    try {
      const canvas = await html2canvas(cardRef.current, { scale: 2, useCORS: true });
      const link = document.createElement('a');
      link.download = 'voiceup-medical-card.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      alert('Could not save image. Try the Print button instead.');
    }
  };

  if (cardGenerated) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Top Bar */}
        <div className="flex items-center px-4 pt-4 pb-3 bg-blue-700 no-print">
          <button onClick={() => setCardGenerated(false)} className="p-2 rounded-xl text-white hover:bg-white/20 min-h-[44px] min-w-[44px] flex items-center justify-center">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <p className="flex-1 text-center font-bold text-white">Bilingual Medical Card</p>
          <div className="w-10" />
        </div>

        <div className="flex gap-3 px-4 pt-4 no-print">
          <button id="print-card-btn" onClick={handlePrint} className="flex-1 btn-primary flex items-center justify-center gap-2">
            🖨️ Print Card
          </button>
          <button id="save-image-btn" onClick={handleSaveImage} className="flex-1 btn-secondary flex items-center justify-center gap-2">
            📷 Save Image
          </button>
        </div>

        {/* The Card */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div ref={cardRef} className="bg-white border-2 border-blue-300 rounded-2xl p-5 shadow-lg max-w-lg mx-auto print-card">
            {/* Card Header */}
            <div className="text-center border-b border-blue-200 pb-3 mb-4">
              <div className="text-2xl font-extrabold text-blue-700">🎙️ VoiceUp</div>
              <div className="text-sm font-bold text-gray-700">Bilingual Medical Information Card</div>
              <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-xs font-semibold text-amber-800">
                  ⚠️ This person has limited English proficiency. Please provide interpreter services.
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  {langCode === 'es' ? 'Esta persona tiene proficiencia limitada en inglés. Por favor proporcione servicios de intérprete.' : ''}
                </p>
              </div>
            </div>

            {/* Two-column card data */}
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 text-xs font-bold text-gray-400 uppercase tracking-wider flex">
                <span className="flex-1">{langObj.flag} In {langObj.label.split('(')[0].trim()}</span>
                <span className="flex-1 text-right">🇺🇸 English</span>
              </div>
              {FIELDS.filter(f => formData[f.key]).map((field) => (
                <div key={field.key} className="col-span-2 grid grid-cols-2 gap-2 border-b border-gray-100 pb-2">
                  <div>
                    <p className="text-xs font-semibold text-blue-600">{field.labelEs}</p>
                    <p className="text-sm font-medium text-gray-900">{formData[field.key]}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500">{field.label}</p>
                    <p className="text-sm font-medium text-gray-900">{translatedCard[field.key] || formData[field.key]}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-200 text-center">
              <p className="text-[10px] text-gray-400">Generated by VoiceUp · voiceup.app · Communication support only</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top Bar */}
      <div className="flex items-center px-4 pt-4 pb-3 bg-blue-700">
        <button id="back-btn-medical" onClick={onBack} className="p-2 rounded-xl text-white hover:bg-white/20 min-h-[44px] min-w-[44px] flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1 text-center">
          <p className="font-bold text-white text-base">🪪 Medical Info Card</p>
          <p className="text-xs text-white/70">Stored on device only — never sent anywhere</p>
        </div>
        <button onClick={handleSave} className="px-3 py-1.5 rounded-lg bg-white/20 text-white text-sm font-semibold hover:bg-white/30 transition min-h-[36px]">
          {saveMsg || 'Save'}
        </button>
      </div>

      <div className="flex-1 px-4 py-5 overflow-y-auto space-y-4">
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
          <p className="text-sm text-blue-800 font-medium">
            ℹ️ Fill out your medical info below. This card translates your information into English for healthcare providers. Data stays on your phone.
          </p>
        </div>

        {FIELDS.map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor={`field-${field.key}`}>
              {field.labelEs} / {field.label}
            </label>
            {field.type === 'select' ? (
              <select
                id={`field-${field.key}`}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                className="text-box"
              >
                <option value="">Select...</option>
                {field.options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea
                id={`field-${field.key}`}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                rows={2}
                className="text-box"
              />
            ) : (
              <input
                id={`field-${field.key}`}
                type={field.type}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="text-box h-12"
              />
            )}
          </div>
        ))}

        <button
          id="generate-card-btn"
          onClick={handleGenerate}
          disabled={isTranslating}
          className="w-full btn-primary flex items-center justify-center gap-2 py-4 text-base mt-4"
        >
          {isTranslating ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Translating...
            </>
          ) : (
            '🪪 Generate Bilingual Card'
          )}
        </button>
      </div>
    </div>
  );
}
