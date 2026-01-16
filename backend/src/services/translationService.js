const fetch = require('node-fetch');

/**
 * Serviço de tradução usando LibreTranslate (API gratuita)
 * Pode ser substituído por Google Translate ou outro serviço
 */

const LIBRE_TRANSLATE_URL = process.env.LIBRE_TRANSLATE_URL || 'https://libretranslate.com';
const IS_LOCAL = LIBRE_TRANSLATE_URL.includes('localhost') || LIBRE_TRANSLATE_URL.includes('127.0.0.1');

if (IS_LOCAL) {
  console.log('[translationService] ℹ️ Usando LibreTranslate LOCAL - otimizando para velocidade');
} else {
  console.log('[translationService] ℹ️ Usando LibreTranslate PÚBLICO - otimizando para rate limiting');
}

/**
 * Traduz um texto com retry exponencial
 */
exports.translate = async (text, targetLanguage, sourceLanguage = 'auto', retries = IS_LOCAL ? 1 : 3) => {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (attempt > 0) {
        // Reduzir delays para LibreTranslate local
        const backoffDelay = IS_LOCAL ? 200 : Math.pow(2, attempt) * 1000;
        console.log(`[translationService.translate] Tentativa ${attempt + 1}/${retries + 1} após ${backoffDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, backoffDelay));
      }

      console.log(`[translationService.translate] Traduzindo: "${text.substring(0, 50)}..." de ${sourceLanguage} para ${targetLanguage}`);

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
        const errorText = response.statusText;
        console.error(`[translationService.translate] Erro na API: ${errorText}`);

        // Se for rate limiting, tenta novamente
        if (response.status === 429 || response.status === 403) {
          lastError = new Error(`Rate limit: ${errorText}`);
          continue;
        }

        throw new Error(`Erro na API de tradução: ${errorText}`);
      }

      const data = await response.json();
      console.log(`[translationService.translate] ✓ Tradução sucesso`);
      return data.translatedText;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        console.warn(`[translationService.translate] Tentativa ${attempt + 1} falhou, tentando novamente...`);
      }
    }
  }

  console.error('[translationService.translate] ✗ Todas as tentativas falharam:', lastError.message);
  throw lastError;
};

/**
 * Traduz múltiplos textos em lote
 */
exports.translateBatch = async (texts, targetLanguage, sourceLanguage = 'auto') => {
  try {
    console.log(`[translationService.translateBatch] Iniciando tradução de ${texts.length} textos para ${targetLanguage}`);

    // Otimizar tamanho do lote e estratégia conforme o tipo de API
    const batchSize = IS_LOCAL ? 20 : 3; // 20 para local, 3 para pública
    const results = [];
    let failedCount = 0;

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      console.log(`[translationService.translateBatch] 📦 Lote ${Math.floor(i / batchSize) + 1}/${Math.ceil(texts.length / batchSize)}`);

      if (IS_LOCAL) {
        // Para LibreTranslate local: processar em paralelo (sem rate limiting)
        const batchPromises = batch.map(text =>
          exports.translate(text, targetLanguage, sourceLanguage)
            .catch(err => {
              console.error('[translationService.translateBatch] ✗ Erro:', err.message);
              failedCount++;
              return text; // Retorna o texto original em caso de erro
            })
        );
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);

        // Pequeno delay entre lotes (apenas para não sobrecarregar)
        if (i + batchSize < texts.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      } else {
        // Para API pública: processar sequencialmente com delays
        for (const text of batch) {
          try {
            const translated = await exports.translate(text, targetLanguage, sourceLanguage);
            results.push(translated);
            // Delay entre requisições para evitar rate limiting
            await new Promise(resolve => setTimeout(resolve, 1500));
          } catch (err) {
            console.error('[translationService.translateBatch] ✗ Erro ao traduzir:', err.message);
            results.push(text); // Retorna o texto original em caso de erro
            failedCount++;
          }
        }

        // Delay entre lotes
        if (i + batchSize < texts.length) {
          console.log(`[translationService.translateBatch] ⏳ Aguardando 3s...`);
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      }
    }

    console.log(`[translationService.translateBatch] Tradução concluída. Sucesso: ${results.length - failedCount}/${results.length}`);

    if (failedCount > 0) {
      console.warn(`[translationService.translateBatch] ⚠️  ${failedCount} traduções falharam e foram mantidas no idioma original`);
    }

    return results;
  } catch (error) {
    console.error('[translationService.translateBatch] Erro ao traduzir lote:', error);
    throw error;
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
