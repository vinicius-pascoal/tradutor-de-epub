# Configuração da API de Tradução

## Problema: Rate Limiting da API Pública

A API pública do LibreTranslate (https://libretranslate.com) tem **limites muito agressivos** de requisições, causando erros como:
- `Too Many Requests` (429)
- `Forbidden` (403)

Isso resulta em traduções incompletas, onde a maioria do texto permanece no idioma original.

## Soluções

### ✅ Opção 1: LibreTranslate Local (Recomendado)

Instale o LibreTranslate localmente usando Docker:

```bash
# Iniciar LibreTranslate local
docker run -ti --rm -p 5000:5000 libretranslate/libretranslate

# Ou com persistência de dados
docker run -ti -p 5000:5000 -v libretranslate_data:/home/libretranslate/.local libretranslate/libretranslate
```

Depois, atualize o arquivo `.env` no backend:

```env
LIBRE_TRANSLATE_URL=http://localhost:5000
```

**Vantagens:**
- ✅ Sem limites de requisições
- ✅ Mais rápido (local)
- ✅ Gratuito
- ✅ Privacidade total

### ✅ Opção 2: Outras APIs de Tradução

Você pode integrar outras APIs modificando o arquivo `backend/src/services/translationService.js`:

#### Google Cloud Translation API

```javascript
const { Translate } = require('@google-cloud/translate').v2;
const translate = new Translate({ key: process.env.GOOGLE_TRANSLATE_API_KEY });

exports.translate = async (text, targetLanguage, sourceLanguage = 'auto') => {
  const [translation] = await translate.translate(text, {
    from: sourceLanguage === 'auto' ? undefined : sourceLanguage,
    to: targetLanguage
  });
  return translation;
};
```

#### DeepL API

```javascript
const fetch = require('node-fetch');

exports.translate = async (text, targetLanguage, sourceLanguage = 'auto') => {
  const response = await fetch('https://api-free.deepl.com/v2/translate', {
    method: 'POST',
    headers: {
      'Authorization': `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      text: [text],
      target_lang: targetLanguage.toUpperCase(),
      source_lang: sourceLanguage === 'auto' ? undefined : sourceLanguage.toUpperCase()
    })
  });
  const data = await response.json();
  return data.translations[0].text;
};
```

### ⚠️ Opção 3: Usar API Pública com Limitações

Se você precisar usar a API pública temporariamente, as configurações atuais já estão otimizadas:
- Retry automático com exponential backoff
- Delays de 1.5s entre requisições
- Delays de 3s entre lotes
- Lotes reduzidos para 3 requisições

Mas ainda assim **haverá muitas falhas** em EPUBs grandes.

## Testando a Conexão

Você pode testar se sua instância do LibreTranslate está funcionando:

```bash
curl -X POST "http://localhost:5000/translate" \
  -H "Content-Type: application/json" \
  -d '{
    "q": "Hello World",
    "source": "en",
    "target": "pt",
    "format": "text"
  }'
```

Resposta esperada:
```json
{
  "translatedText": "Olá Mundo"
}
```

## Logs de Tradução

O sistema agora exibe logs mais claros:
- ✓ = Tradução bem-sucedida
- ✗ = Tradução falhou
- 📦 = Processando lote
- ⏳ = Aguardando delay
- ⚠️ = Avisos sobre falhas

Monitore os logs do backend para ver quantas traduções estão falhando.
