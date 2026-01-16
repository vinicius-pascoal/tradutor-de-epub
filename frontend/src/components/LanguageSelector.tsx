'use client';

import { useState, useEffect } from 'react';
import { Languages, ArrowRight, Loader2 } from 'lucide-react';
import axios from 'axios';

interface Language {
  code: string;
  name: string;
}

interface LanguageSelectorProps {
  detectedLanguage: string;
  selectedLanguage: string;
  onLanguageSelect: (language: string) => void;
  uploadedFile: any;
  onTranslationStart: () => void;
  onTranslationComplete: (url: string) => void;
}

export default function LanguageSelector({
  detectedLanguage,
  selectedLanguage,
  onLanguageSelect,
  uploadedFile,
  onTranslationStart,
  onTranslationComplete,
}: LanguageSelectorProps) {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLanguages();
  }, []);

  const fetchLanguages = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get(`${apiUrl}/epub/languages`);
      setLanguages(response.data);
    } catch (err) {
      console.error('Erro ao buscar idiomas:', err);
    }
  };

  const handleTranslate = async () => {
    if (!selectedLanguage) {
      setError('Por favor, selecione um idioma de destino');
      return;
    }

    setError('');
    setTranslating(true);
    onTranslationStart();

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.post(`${apiUrl}/epub/translate`, {
        filename: uploadedFile.filename,
        targetLanguage: selectedLanguage,
        sourceLanguage: detectedLanguage,
      });

      // Monta a URL de download corretamente sem duplicar /api
      const downloadUrl = `${apiUrl.replace('/api', '')}/api/epub${response.data.downloadUrl}`;
      onTranslationComplete(downloadUrl);
    } catch (err: any) {
      console.error('Erro ao traduzir:', err);
      setError(err.response?.data?.error || 'Erro ao traduzir o arquivo');
    } finally {
      setTranslating(false);
    }
  };

  const detectedLangName = languages.find(l => l.code === detectedLanguage)?.name || detectedLanguage;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center space-x-4">
        <Languages className="w-8 h-8 text-primary-600" />
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
          Selecione o idioma de destino
        </h2>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-center space-x-6">
          {/* Idioma detectado */}
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Idioma detectado</p>
            <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-6 py-3 rounded-lg font-semibold">
              {detectedLangName}
            </div>
          </div>

          <ArrowRight className="w-8 h-8 text-gray-400" />

          {/* Seletor de idioma */}
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Traduzir para</p>
            <select
              value={selectedLanguage}
              onChange={(e) => onLanguageSelect(e.target.value)}
              className="bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg px-6 py-3 font-semibold text-gray-800 dark:text-white focus:outline-none focus:border-primary-500 cursor-pointer"
              disabled={translating}
            >
              <option value="">Selecione...</option>
              {languages
                .filter(lang => lang.code !== detectedLanguage)
                .map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg">
          <p className="text-red-800 dark:text-red-300">{error}</p>
        </div>
      )}

      <div className="text-center">
        <button
          onClick={handleTranslate}
          disabled={!selectedLanguage || translating}
          className={`
            px-8 py-4 rounded-lg font-bold text-lg transition-all duration-200
            ${selectedLanguage && !translating
              ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-lg hover:shadow-xl'
              : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
            }
          `}
        >
          {translating ? (
            <span className="flex items-center">
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Traduzindo...
            </span>
          ) : (
            'Iniciar Tradução'
          )}
        </button>
      </div>
    </div>
  );
}
