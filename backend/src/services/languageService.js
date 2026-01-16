const franc = require('franc');

/**
 * Mapeamento de códigos ISO 639-3 (franc) para ISO 639-1
 */
const languageMap = {
  'por': 'pt',
  'eng': 'en',
  'spa': 'es',
  'fra': 'fr',
  'deu': 'de',
  'ita': 'it',
  'jpn': 'ja',
  'kor': 'ko',
  'zho': 'zh',
  'rus': 'ru',
  'ara': 'ar',
  'hin': 'hi',
  'nld': 'nl',
  'pol': 'pl',
  'tur': 'tr',
  'vie': 'vi',
  'tha': 'th',
  'swe': 'sv',
  'dan': 'da',
  'fin': 'fi',
  'nor': 'no',
  'ces': 'cs',
  'ron': 'ro',
  'hun': 'hu',
  'heb': 'he',
  'ind': 'id',
  'ukr': 'uk',
  'cat': 'ca',
  'hrv': 'hr',
  'slk': 'sk',
  'bul': 'bg',
  'lit': 'lt',
  'slv': 'sl',
  'lav': 'lv',
  'est': 'et'
};

/**
 * Nomes dos idiomas
 */
const languageNames = {
  'pt': 'Português',
  'en': 'English',
  'es': 'Español',
  'fr': 'Français',
  'de': 'Deutsch',
  'it': 'Italiano',
  'ja': '日本語',
  'ko': '한국어',
  'zh': '中文',
  'ru': 'Русский',
  'ar': 'العربية',
  'hi': 'हिन्दी',
  'nl': 'Nederlands',
  'pl': 'Polski',
  'tr': 'Türkçe',
  'vi': 'Tiếng Việt',
  'th': 'ไทย',
  'sv': 'Svenska',
  'da': 'Dansk',
  'fi': 'Suomi',
  'no': 'Norsk',
  'cs': 'Čeština',
  'ro': 'Română',
  'hu': 'Magyar',
  'he': 'עברית',
  'id': 'Bahasa Indonesia',
  'uk': 'Українська',
  'ca': 'Català',
  'hr': 'Hrvatski',
  'sk': 'Slovenčina',
  'bg': 'Български',
  'lt': 'Lietuvių',
  'sl': 'Slovenščina',
  'lv': 'Latviešu',
  'et': 'Eesti'
};

/**
 * Detecta o idioma de um texto
 */
exports.detectLanguage = async (text) => {
  try {
    // Usa a biblioteca franc para detectar o idioma
    const detectedLang = franc(text, { minLength: 10 });

    if (detectedLang === 'und') {
      throw new Error('Não foi possível detectar o idioma');
    }

    // Converte para código ISO 639-1
    const langCode = languageMap[detectedLang] || detectedLang;
    const langName = languageNames[langCode] || langCode;

    return {
      code: langCode,
      name: langName,
      confidence: 0.9 // franc não fornece confiança, valor estimado
    };
  } catch (error) {
    console.error('Erro ao detectar idioma:', error);
    throw new Error('Não foi possível detectar o idioma do texto');
  }
};

/**
 * Retorna lista de idiomas suportados
 */
exports.getSupportedLanguages = () => {
  return Object.entries(languageNames).map(([code, name]) => ({
    code,
    name
  })).sort((a, b) => a.name.localeCompare(b.name));
};
