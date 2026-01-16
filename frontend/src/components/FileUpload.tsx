'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Loader2 } from 'lucide-react';
import axios from 'axios';

interface FileUploadProps {
  onFileUpload: (file: any) => void;
  onLanguageDetected: (language: string) => void;
}

export default function FileUpload({ onFileUpload, onLanguageDetected }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setError('');
    setUploading(true);

    try {
      // Upload do arquivo
      const formData = new FormData();
      formData.append('epub', file);

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const uploadResponse = await axios.post(`${apiUrl}/epub/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const uploadedFile = uploadResponse.data.file;
      onFileUpload(uploadedFile);

      // Detectar idioma
      setDetecting(true);
      const detectResponse = await axios.post(`${apiUrl}/epub/detect-language`, {
        filename: uploadedFile.filename,
      });

      onLanguageDetected(detectResponse.data.language);
    } catch (err: any) {
      console.error('Erro:', err);
      setError(err.response?.data?.error || 'Erro ao processar arquivo');
    } finally {
      setUploading(false);
      setDetecting(false);
    }
  }, [onFileUpload, onLanguageDetected]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/epub+zip': ['.epub'],
    },
    maxFiles: 1,
    multiple: false,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={`
          border-3 border-dashed rounded-xl p-12 text-center cursor-pointer
          transition-all duration-200 ease-in-out
          ${isDragActive
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500'
          }
          ${uploading || detecting ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} disabled={uploading || detecting} />

        <div className="flex flex-col items-center justify-center space-y-4">
          {uploading || detecting ? (
            <>
              <Loader2 className="w-16 h-16 text-primary-500 animate-spin" />
              <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                {uploading ? 'Enviando arquivo...' : 'Detectando idioma...'}
              </p>
            </>
          ) : (
            <>
              {isDragActive ? (
                <FileText className="w-16 h-16 text-primary-500" />
              ) : (
                <Upload className="w-16 h-16 text-gray-400" />
              )}
              <div>
                <p className="text-xl font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {isDragActive
                    ? 'Solte o arquivo aqui'
                    : 'Arraste um arquivo EPUB ou clique para selecionar'
                  }
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Apenas arquivos .epub (máx. 50MB)
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg">
          <p className="text-red-800 dark:text-red-300">{error}</p>
        </div>
      )}
    </div>
  );
}
