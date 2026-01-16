const epubService = require('../services/epubService');
const languageService = require('../services/languageService');
const translationService = require('../services/translationService');
const path = require('path');
const fs = require('fs');

/**
 * Upload de arquivo EPUB
 */
exports.uploadEpub = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo foi enviado' });
    }

    const filePath = req.file.path;
    const fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      path: filePath
    };

    res.json({
      message: 'Arquivo enviado com sucesso',
      file: fileInfo
    });
  } catch (error) {
    console.error('Erro ao fazer upload:', error);
    res.status(500).json({ error: 'Erro ao fazer upload do arquivo', details: error.message });
  }
};

/**
 * Detecta o idioma do EPUB
 */
exports.detectLanguage = async (req, res) => {
  try {
    const { filename } = req.body;

    if (!filename) {
      return res.status(400).json({ error: 'Nome do arquivo não fornecido' });
    }

    const filePath = path.join(__dirname, '../../uploads', filename);

    console.log(`[detectLanguage] Processando arquivo: ${filePath}`);

    if (!fs.existsSync(filePath)) {
      console.error(`[detectLanguage] Arquivo não encontrado: ${filePath}`);
      return res.status(404).json({ error: 'Arquivo não encontrado' });
    }

    // Extrai texto do EPUB
    console.log(`[detectLanguage] Extraindo texto do EPUB...`);
    const text = await epubService.extractText(filePath);

    if (!text || text.length === 0) {
      console.error(`[detectLanguage] Nenhum texto foi extraído do EPUB`);
      return res.status(400).json({ error: 'Nenhum conteúdo de texto encontrado no EPUB' });
    }

    console.log(`[detectLanguage] Texto extraído: ${text.substring(0, 100)}...`);

    // Detecta o idioma
    console.log(`[detectLanguage] Detectando idioma...`);
    const detectedLanguage = await languageService.detectLanguage(text);

    console.log(`[detectLanguage] Idioma detectado: ${detectedLanguage.code}`);

    res.json({
      language: detectedLanguage.code,
      languageName: detectedLanguage.name,
      confidence: detectedLanguage.confidence
    });
  } catch (error) {
    console.error('[detectLanguage] Erro:', error);
    res.status(500).json({
      error: 'Erro ao detectar idioma',
      details: error.message
    });
  }
};

/**
 * Traduz o EPUB
 */
exports.translateEpub = async (req, res) => {
  try {
    const { filename, targetLanguage, sourceLanguage } = req.body;

    if (!filename || !targetLanguage) {
      return res.status(400).json({ error: 'Parâmetros obrigatórios não fornecidos' });
    }

    const inputPath = path.join(__dirname, '../../uploads', filename);

    if (!fs.existsSync(inputPath)) {
      return res.status(404).json({ error: 'Arquivo não encontrado' });
    }

    // Traduz o EPUB
    const outputFilename = await epubService.translateEpub(
      inputPath,
      targetLanguage,
      sourceLanguage
    );

    res.json({
      message: 'Tradução concluída com sucesso',
      filename: outputFilename,
      downloadUrl: `/api/epub/download/${outputFilename}`
    });
  } catch (error) {
    console.error('Erro ao traduzir:', error);
    res.status(500).json({ error: 'Erro ao traduzir o arquivo', details: error.message });
  }
};

/**
 * Download do EPUB traduzido
 */
exports.downloadEpub = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../../uploads', filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Arquivo não encontrado' });
    }

    res.download(filePath, filename, (err) => {
      if (err) {
        console.error('Erro ao fazer download:', err);
        res.status(500).json({ error: 'Erro ao fazer download' });
      }
    });
  } catch (error) {
    console.error('Erro ao fazer download:', error);
    res.status(500).json({ error: 'Erro ao fazer download', details: error.message });
  }
};

/**
 * Lista idiomas suportados
 */
exports.getSupportedLanguages = async (req, res) => {
  try {
    const languages = languageService.getSupportedLanguages();
    res.json(languages);
  } catch (error) {
    console.error('Erro ao obter idiomas:', error);
    res.status(500).json({ error: 'Erro ao obter lista de idiomas', details: error.message });
  }
};
