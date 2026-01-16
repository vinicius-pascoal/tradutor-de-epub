'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import LanguageSelector from '@/components/LanguageSelector';
import TranslationProgress from '@/components/TranslationProgress';
import { BookOpen } from 'lucide-react';

export default function Home() {
  const [uploadedFile, setUploadedFile] = useState<any>(null);
  const [detectedLanguage, setDetectedLanguage] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationProgress, setTranslationProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string>('');

  const handleFileUpload = (file: any) => {
    setUploadedFile(file);
    setDownloadUrl('');
  };

  const handleLanguageDetected = (language: string) => {
    setDetectedLanguage(language);
  };

  const handleTranslationComplete = (url: string) => {
    setDownloadUrl(url);
    setIsTranslating(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-4">
            <BookOpen className="w-16 h-16 text-primary-600" />
          </div>
          <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-3">
            Tradutor de EPUB
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Traduza seus e-books para qualquer idioma
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
            {/* Upload Section */}
            <div className="mb-8">
              <FileUpload
                onFileUpload={handleFileUpload}
                onLanguageDetected={handleLanguageDetected}
              />
            </div>

            {/* Language Selection */}
            {uploadedFile && detectedLanguage && (
              <div className="mb-8">
                <LanguageSelector
                  detectedLanguage={detectedLanguage}
                  selectedLanguage={selectedLanguage}
                  onLanguageSelect={setSelectedLanguage}
                  uploadedFile={uploadedFile}
                  onTranslationStart={() => setIsTranslating(true)}
                  onTranslationComplete={handleTranslationComplete}
                />
              </div>
            )}

            {/* Translation Progress */}
            {isTranslating && (
              <div className="mb-8">
                <TranslationProgress progress={translationProgress} />
              </div>
            )}

            {/* Download Section */}
            {downloadUrl && (
              <div className="text-center">
                <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700 rounded-lg p-6">
                  <h3 className="text-2xl font-semibold text-green-800 dark:text-green-300 mb-4">
                    ✓ Tradução concluída!
                  </h3>
                  <a
                    href={downloadUrl}
                    download
                    className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition duration-200"
                  >
                    Baixar EPUB Traduzido
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
              <div className="text-3xl mb-3">🌍</div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">
                Múltiplos Idiomas
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Suporte para mais de 30 idiomas diferentes
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
              <div className="text-3xl mb-3">🤖</div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">
                Detecção Automática
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Identifica automaticamente o idioma do livro
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
              <div className="text-3xl mb-3">📚</div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">
                Preserva Formatação
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Mantém a estrutura original do EPUB
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
