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
    const htmlFiles = files.filter(f => f.match(/\.(html|xhtml|htm)$/i) && !zip.files[f].dir);
    console.log(`[epubService.extractText] Processando ${htmlFiles.length} arquivos HTML`);

    for (const filename of htmlFiles) {
      try {
        const content = await zip.files[filename].async('string');

        // Remove tags HTML e scripts
        const text = content
          .replace(/<script[^>]*>.*?<\/script>/gi, '')
          .replace(/<style[^>]*>.*?<\/style>/gi, '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (text.length > 0) {
          textContent += text + ' ';
        }

        if (textContent.length > maxChars) {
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

    // Processa cada arquivo HTML/XHTML em paralelo para maior velocidade
    const files = Object.keys(zip.files);
    const htmlFiles = files.filter(f => f.match(/\.(html|xhtml|htm)$/i) && !zip.files[f].dir);

    console.log(`[translateEpub] Processando ${htmlFiles.length} arquivos HTML em paralelo`);

    const translationPromises = htmlFiles.map(async (filename) => {
      try {
        const content = await zip.files[filename].async('string');
        const translatedContent = await translateHtmlContent(content, targetLanguage, sourceLanguage);
        return { filename, translatedContent, success: true };
      } catch (err) {
        console.warn(`Erro ao traduzir arquivo ${filename}:`, err.message);
        return { filename, translatedContent: null, success: false };
      }
    });

    // Aguarda todas as traduções em paralelo
    const results = await Promise.all(translationPromises);

    // Atualiza os arquivos no ZIP
    results.forEach(({ filename, translatedContent, success }) => {
      if (success && translatedContent) {
        zip.file(filename, translatedContent);
      }
    });

    // Gera o novo arquivo EPUB com nome baseado no arquivo original
    // Remove o timestamp do nome se existir (formato: timestamp-randomid_originalname.epub)
    let baseName = path.basename(inputPath, '.epub');

    // Se o nome contém o padrão timestamp-id_, remove essa parte
    if (baseName.match(/^\d+-\d+_/)) {
      baseName = baseName.replace(/^\d+-\d+_/, '');
    }

    const outputFilename = `${baseName}_${targetLanguage}.epub`;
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
    console.log(`[translateHtmlContent] Iniciando tradução de HTML com ${html.length} caracteres`);

    // Extrai blocos de texto entre tags (melhorado)
    const textBlocks = [];
    const placeholders = [];
    let modifiedHtml = html;

    // Regex mais robusto para pegar texto entre tags
    const textRegex = />([^<>]+)</g;
    let match;
    let index = 0;

    while ((match = textRegex.exec(html)) !== null) {
      const text = match[1].trim();
      // Apenas traduz se o texto tiver mais de 3 caracteres e não for apenas números/espaços
      if (text.length > 3 && !/^[\d\s]*$/.test(text) && !/^\s*$/.test(text)) {
        textBlocks.push(text);
        const placeholder = `__TRANSLATE_${index}__`;
        placeholders.push({ placeholder, original: text });
        index++;
      }
    }

    console.log(`[translateHtmlContent] Encontrados ${textBlocks.length} blocos de texto para traduzir`);

    // Traduz todos os blocos de texto
    if (textBlocks.length > 0) {
      console.log(`[translateHtmlContent] Iniciando tradução de ${textBlocks.length} blocos...`);

      const translations = await translationService.translateBatch(
        textBlocks,
        targetLanguage,
        sourceLanguage
      );

      console.log(`[translateHtmlContent] Tradução concluída. Substituindo placeholders...`);

      // Substitui o texto original pelas traduções no HTML
      placeholders.forEach((item, idx) => {
        if (translations[idx]) {
          // Usa uma abordagem mais segura para substituir
          modifiedHtml = modifiedHtml.replace(
            `>${item.original}<`,
            `>${translations[idx]}<`
          );
        }
      });
    }

    console.log(`[translateHtmlContent] HTML traduzido com sucesso`);
    return modifiedHtml;
  } catch (error) {
    console.error('[translateHtmlContent] Erro ao traduzir conteúdo HTML:', error);
    throw error; // Lança o erro para o chamador lidar
  }
}
