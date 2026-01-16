const JSZip = require('jszip');
const fs = require('fs').promises;
const path = require('path');
const xml2js = require('xml2js');
const translationService = require('./translationService');

/**
 * Extrai texto do arquivo EPUB para detecção de idioma
 */
exports.extractText = async (epubPath) => {
  try {
    const data = await fs.readFile(epubPath);
    const zip = await JSZip.loadAsync(data);

    let textContent = '';
    const maxChars = 10000; // Limita a quantidade de texto para detecção

    // Procura por arquivos HTML/XHTML dentro do EPUB
    for (const filename in zip.files) {
      if (filename.match(/\.(html|xhtml|htm)$/i)) {
        const content = await zip.files[filename].async('string');
        // Remove tags HTML
        const text = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        textContent += text + ' ';

        if (textContent.length > maxChars) break;
      }
    }

    return textContent.substring(0, maxChars);
  } catch (error) {
    console.error('Erro ao extrair texto do EPUB:', error);
    throw new Error('Não foi possível extrair texto do EPUB');
  }
};

/**
 * Traduz o arquivo EPUB
 */
exports.translateEpub = async (inputPath, targetLanguage, sourceLanguage) => {
  try {
    const data = await fs.readFile(inputPath);
    const zip = await JSZip.loadAsync(data);

    // Processa cada arquivo HTML/XHTML
    for (const filename in zip.files) {
      if (filename.match(/\.(html|xhtml|htm)$/i)) {
        const content = await zip.files[filename].async('string');

        // Traduz o conteúdo HTML preservando as tags
        const translatedContent = await translateHtmlContent(content, targetLanguage, sourceLanguage);

        // Atualiza o arquivo no ZIP
        zip.file(filename, translatedContent);
      }
    }

    // Gera o novo arquivo EPUB
    const outputFilename = path.basename(inputPath, '.epub') + `_${targetLanguage}.epub`;
    const outputPath = path.join(path.dirname(inputPath), outputFilename);

    const buffer = await zip.generateAsync({ type: 'nodebuffer' });
    await fs.writeFile(outputPath, buffer);

    return outputFilename;
  } catch (error) {
    console.error('Erro ao traduzir EPUB:', error);
    throw new Error('Não foi possível traduzir o EPUB');
  }
};

/**
 * Traduz conteúdo HTML preservando tags
 */
async function translateHtmlContent(html, targetLanguage, sourceLanguage) {
  try {
    // Extrai blocos de texto entre tags
    const textBlocks = [];
    const placeholders = [];

    let modifiedHtml = html;
    const textRegex = />([^<]+)</g;
    let match;
    let index = 0;

    while ((match = textRegex.exec(html)) !== null) {
      const text = match[1].trim();
      if (text.length > 0 && !text.match(/^[\s\n\r]*$/)) {
        textBlocks.push(text);
        const placeholder = `__TRANSLATE_${index}__`;
        placeholders.push(placeholder);
        modifiedHtml = modifiedHtml.replace(text, placeholder);
        index++;
      }
    }

    // Traduz todos os blocos de texto
    if (textBlocks.length > 0) {
      const translations = await translationService.translateBatch(
        textBlocks,
        targetLanguage,
        sourceLanguage
      );

      // Substitui os placeholders pelas traduções
      translations.forEach((translation, idx) => {
        modifiedHtml = modifiedHtml.replace(placeholders[idx], translation);
      });
    }

    return modifiedHtml;
  } catch (error) {
    console.error('Erro ao traduzir conteúdo HTML:', error);
    return html; // Retorna o original em caso de erro
  }
}
