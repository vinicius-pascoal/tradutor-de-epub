'use client';

import { Loader2 } from 'lucide-react';

interface TranslationProgressProps {
  progress: number;
}

export default function TranslationProgress({ progress }: TranslationProgressProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center space-x-3">
        <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
          Traduzindo seu e-book...
        </h3>
      </div>

      <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
        <div
          className="bg-primary-600 h-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-center text-sm text-gray-600 dark:text-gray-400">
        Isso pode levar alguns minutos dependendo do tamanho do arquivo
      </p>
    </div>
  );
}
