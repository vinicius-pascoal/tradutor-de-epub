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
    console.log(`[epubService.extractText] Iniciando leitura do arquivo: ${epubPath}`);
    
    const data = await fs.readFile(epubPath);
    console.log(`[epubService.extractText] Arquivo lido: ${data.length} bytes`);
    
    const zip = await JSZip.loadAsync(data);
    console.log(`[epubService.extractText] ZIP carregado com sucesso`);

    let textContent = '';
    const maxChars = 10000; // Limita a quantidade de texto para detecção

    // Procura por arquivos HTML/XHTML dentro do EPUB
    const files = Object.keys(zip.files);
    console.log(`[epubService.extractText] Total de arquivos no ZIP: ${files.length}`);
    
    const htmlFiles = files.filter(f => f.match(/\.(html|xhtml|htm)$/i) && !zip.files[f].dir);
    console.log(`[epubService.extractText] Arquivos HTML encontrados: ${htmlFiles.length}`);

    for (const filename of htmlFiles) {
      try {
        console.log(`[epubService.extractText] Processando: ${filename}`);
        const content = await zip.files[filename].async('string');
        
        // Remove tags HTML e scripts
        const text = content
          .replace(/<script[^>]*>.*?<\/script>/gi, '')
          .replace(/<style[^>]*>.*?<\/style>/gi, '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (text.length > 0) {
          console.log(`[epubService.extractText] Texto extraído: ${text.substring(0, 50)}... (${text.length} chars)`);
          textContent += text + ' ';
        }

        if (textContent.length > maxChars) {
          console.log(`[epubService.extractText] Limite de caracteres atingido`);
          break;
        }
      } catch (err) {
        console.warn(`[epubService.extractText] Erro ao processar ${filename}:`, err.message);
        continue;
      }
    }

    console.log(`[epubService.extractText] Total de texto extraído: ${textContent.length} caracteres`);

    if (textContent.length === 0) {
      throw new Error('Nenhum conteúdo de texto encontrado no EPUB');
    }

    return textContent.substring(0, maxChars);
  } catch (error) {
    console.error('[epubService.extractText] Erro:', error);
    throw error;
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
    const files = Object.keys(zip.files);

    for (const filename of files) {
      if (filename.match(/\.(html|xhtml|htm)$/i) && !zip.files[filename].dir) {
        try {
          const content = await zip.files[filename].async('string');

          // Traduz o conteúdo HTML preservando as tags
          const translatedContent = await translateHtmlContent(content, targetLanguage, sourceLanguage);

          // Atualiza o arquivo no ZIP
          zip.file(filename, translatedContent);
        } catch (err) {
          console.warn(`Erro ao traduzir arquivo ${filename}:`, err.message);
          // Continua com o próximo arquivo mesmo se houver erro
        }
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
