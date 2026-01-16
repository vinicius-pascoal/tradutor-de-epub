const fetch = require('node-fetch');

/**
 * Serviço de tradução usando LibreTranslate (API gratuita)
 * Pode ser substituído por Google Translate ou outro serviço
 */

const LIBRE_TRANSLATE_URL = process.env.LIBRE_TRANSLATE_URL || 'https://libretranslate.com';

/**
 * Traduz um texto
 */
exports.translate = async (text, targetLanguage, sourceLanguage = 'auto') => {
  try {
    const response = await fetch(`${LIBRE_TRANSLATE_URL}/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        q: text,
        source: sourceLanguage,
        target: targetLanguage,
        format: 'text'
      })
    });

    if (!response.ok) {
      throw new Error(`Erro na API de tradução: ${response.statusText}`);
    }

    const data = await response.json();
    return data.translatedText;
  } catch (error) {
    console.error('Erro ao traduzir texto:', error);
    throw new Error('Não foi possível traduzir o texto');
  }
};

/**
 * Traduz múltiplos textos em lote
 */
exports.translateBatch = async (texts, targetLanguage, sourceLanguage = 'auto') => {
  try {
    // Traduz em lote com limite de requisições
    const batchSize = 10;
    const results = [];

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchPromises = batch.map(text =>
        exports.translate(text, targetLanguage, sourceLanguage)
          .catch(err => {
            console.error('Erro ao traduzir item do lote:', err);
            return text; // Retorna o texto original em caso de erro
          })
      );

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Pequeno delay entre lotes para evitar rate limiting
      if (i + batchSize < texts.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    return results;
  } catch (error) {
    console.error('Erro ao traduzir lote:', error);
    throw new Error('Não foi possível traduzir o lote de textos');
  }
};

/**
 * Verifica se o serviço de tradução está disponível
 */
exports.checkService = async () => {
  try {
    const response = await fetch(`${LIBRE_TRANSLATE_URL}/languages`, {
      method: 'GET'
    });

    return response.ok;
  } catch (error) {
    console.error('Erro ao verificar serviço de tradução:', error);
    return false;
  }
};
