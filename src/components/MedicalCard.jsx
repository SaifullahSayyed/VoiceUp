import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, FileImage, Printer, ArrowLeft, Save, CheckCircle, ShieldAlert, Heart, Info, ChevronDown } from 'lucide-react';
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
      const canvas = await html2canvas(cardRef.current, { scale: 3, useCORS: true, backgroundColor: '#ffffff' });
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
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="min-h-screen relative z-10 flex flex-col pb-10"
      >
        {/* Top Bar */}
        <div className="flex items-center px-4 pt-safe pt-6 pb-4 bg-gradient-to-r from-blue-700 to-indigo-800 shadow-sm no-print z-20">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setCardGenerated(false)} className="p-2 rounded-xl text-white hover:bg-white/20 min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors">
            <ArrowLeft className="w-6 h-6" strokeWidth={2.5} />
          </motion.button>
          <p className="flex-1 text-center font-bold text-white tracking-wide">Bilingual Medical Card</p>
          <div className="w-11" />
        </div>

        <div className="flex gap-3 px-4 pt-6 pb-2 no-print z-10">
          <motion.button whileTap={{ scale: 0.95 }} id="print-card-btn" onClick={handlePrint} className="flex-1 btn-primary flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30">
            <Printer className="w-5 h-5" /> Print
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} id="save-image-btn" onClick={handleSaveImage} className="flex-1 btn-secondary bg-white/60 backdrop-blur-md flex items-center justify-center gap-2 shadow-md hover:bg-white">
            <FileImage className="w-5 h-5" /> Save Image
          </motion.button>
        </div>

        {/* The Card */}
        <div className="flex-1 p-4 overflow-y-auto no-scrollbar z-10">
          <div ref={cardRef} className="bg-white border text-gray-900 border-gray-200 rounded-[2rem] p-6 shadow-2xl max-w-lg mx-auto print-card overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            
            <div className="relative text-center pb-5 mb-5 border-b border-gray-100 pt-2">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg border-2 border-indigo-100 mb-3 text-indigo-600">
                <Heart className="w-8 h-8 fill-indigo-100" strokeWidth={2} />
              </div>
              <div className="text-2xl font-black text-indigo-900 tracking-tight">VoiceUp</div>
              <div className="text-[11px] font-bold text-indigo-500 uppercase tracking-widest mt-1">Bilingual Medical Info</div>
              <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-left shadow-sm">
                <ShieldAlert className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                   <p className="text-[10px] font-bold text-red-700 uppercase tracking-widest mb-1 leading-tight">Attention Provider</p>
                   <p className="text-xs font-semibold text-red-900 leading-snug">
                    This person has limited English proficiency. Please provide interpreter services.
                  </p>
                </div>
              </div>
            </div>

            {/* Two-column card data */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 px-1 relative">
              <div className="col-span-2 text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center">
                <span className="flex-1 flex items-center gap-1.5 border-b border-gray-200 pb-1">
                  <span className="text-sm">{langObj.flag}</span>
                  {langObj.label.split('(')[0].trim()}
                </span>
                <span className="flex-1 flex items-center justify-end gap-1.5 border-b border-gray-200 pb-1">
                  English <span className="text-sm">🇺🇸</span>
                </span>
              </div>
              
              {FIELDS.filter(f => formData[f.key]).map((field) => (
                <div key={field.key} className="col-span-2 grid grid-cols-2 gap-4 pb-4 border-b border-gray-50 last:border-0 relative before:content-[''] before:absolute before:inset-0 before:-z-10 before:w-[1px] before:bg-gray-100 before:mx-auto before:left-1/2">
                  <div className="pr-2">
                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-1">{field.labelEs}</p>
                    <p className="text-sm font-bold text-gray-900 leading-snug break-words">{formData[field.key]}</p>
                  </div>
                  <div className="pl-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{field.label}</p>
                    <p className="text-sm font-bold text-gray-800 leading-snug break-words">{translatedCard[field.key] || formData[field.key]}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 text-center">
              <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest">Generated by VoiceUp · voiceup.app</p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4 }}
      className="min-h-screen flex flex-col relative z-10 pb-10"
    >
      {/* Top Bar */}
      <div className="flex items-center px-4 pt-safe pt-6 pb-4 bg-gradient-to-r from-blue-700 to-indigo-800 shadow-sm z-20">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="p-2 rounded-xl text-white hover:bg-white/20 min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors">
          <ArrowLeft className="w-6 h-6" strokeWidth={2.5} />
        </motion.button>
        <div className="flex-1 text-center font-bold text-white text-base flex justify-center items-center gap-2">
          <User className="w-5 h-5" /> Medical Info
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={handleSave} className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md text-white text-sm font-bold hover:bg-white/20 transition-all border border-white/10 min-h-[40px] flex items-center justify-center min-w-[70px]">
          {saveMsg || <span className="flex items-center gap-1.5"><Save className="w-4 h-4" /> Save</span>}
        </motion.button>
      </div>

      <div className="flex-1 px-4 py-5 overflow-y-auto space-y-5 z-10 pb-[100px]">
        <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="p-4 glass-panel bg-indigo-50/50 border border-indigo-200/50 rounded-2xl flex items-start gap-3 shadow-sm">
          <Info className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-indigo-900 font-semibold leading-relaxed tracking-wide">
            Fill out your medical info below. This auto-translates your card into English for healthcare providers. Data stays securely on your phone.
          </p>
        </motion.div>

        {FIELDS.map((field, i) => (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} key={field.key} className="relative">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 pl-1" htmlFor={`field-${field.key}`}>
              {field.labelEs} / {field.label}
            </label>
            {field.type === 'select' ? (
              <div className="relative">
                <select
                  id={`field-${field.key}`}
                  value={formData[field.key] || ''}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  className="w-full appearance-none glass-panel bg-white/70 border border-white/60 rounded-xl px-4 py-3.5 pr-10 text-base font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[52px] shadow-sm transition-all focus:bg-white"
                >
                  <option value="">Select...</option>
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <ChevronDown className="w-5 h-5" strokeWidth={3} />
                </div>
              </div>
            ) : field.type === 'textarea' ? (
              <textarea
                id={`field-${field.key}`}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                rows={2}
                className="w-full glass-panel bg-white/70 border border-white/60 rounded-[1.2rem] p-4 text-base font-bold text-gray-900 resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-sm transition-all focus:bg-white"
              />
            ) : (
              <input
                id={`field-${field.key}`}
                type={field.type}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="w-full glass-panel bg-white/70 border border-white/60 rounded-xl px-4 text-base font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[52px] shadow-sm transition-all focus:bg-white h-12"
              />
            )}
          </motion.div>
        ))}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          id="generate-card-btn"
          onClick={handleGenerate}
          disabled={isTranslating}
          className="w-full btn-primary flex items-center justify-center gap-2 py-4 text-base mt-2 shadow-xl shadow-blue-500/20"
        >
          {isTranslating ? (
            <>
               <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
               <span className="font-bold tracking-wide">Translating...</span>
            </>
          ) : (
            <>
              <User className="w-5 h-5" /> 
              <span className="font-extrabold tracking-wide">Generate Bilingual Card</span>
            </>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}
