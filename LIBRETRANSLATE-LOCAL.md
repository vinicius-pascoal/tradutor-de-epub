# 🚀 Guia Rápido: Usar LibreTranslate Local (Mais Rápido)

## Iniciar LibreTranslate Localmente

### Opção 1: Com Docker Compose (Recomendado)

```bash
# Na pasta raiz do projeto, execute:
docker-compose up -d

# Aguarde 30-40 segundos para o container ficar pronto
# Depois atualize o backend:
```

**Arquivo `backend/.env`:**
```env
LIBRE_TRANSLATE_URL=http://localhost:5000
```

### Opção 2: Com Docker Direto

```bash
docker run -d \
  --name libretranslate \
  -p 5000:5000 \
  -e WORKERS=4 \
  -e THREADS=8 \
  -e DISABLE_TELEMETRY=1 \
  -v libretranslate_data:/home/libretranslate/.local \
  libretranslate/libretranslate:latest
```

Depois configure: `LIBRE_TRANSLATE_URL=http://localhost:5000`

## Teste de Velocidade

### Com LibreTranslate Público
- ⏱️ ~1-2 min para um EPUB pequeno (devido aos delays)
- ⚠️ Muitas falhas por rate limiting
- 🛑 EPUBs grandes: pode falhar completamente

### Com LibreTranslate Local
- ⚡ ~10-20 segundos para um EPUB pequeno
- ✅ Sem falhas
- 🎯 Escalável para EPUBs muito grandes

## Otimizações Automáticas

O backend detecta automaticamente se é local ou público e otimiza:

### Para LibreTranslate Local
```
✅ Processamento em PARALELO (20 textos simultâneos)
✅ Sem delays entre requisições
✅ Apenas 1 tentativa de retry
✅ Delay de 100ms entre lotes
```

**Resultado: ~10x mais rápido!**

### Para LibreTranslate Público
```
⏳ Processamento SEQUENCIAL (3 textos por vez)
⏳ 1.5s entre requisições
⏳ 3 tentativas de retry (com exponential backoff)
⏳ 3s entre lotes
```

## Verificar se está funcionando

```bash
# Testar se o LibreTranslate está respondendo
curl -X POST "http://localhost:5000/translate" \
  -H "Content-Type: application/json" \
  -d '{
    "q": "Hello world",
    "source": "en",
    "target": "pt",
    "format": "text"
  }'

# Resposta esperada:
# {"translatedText":"Olá mundo"}
```

## Logs do Backend

Você verá no console:
```
[translationService] ℹ️ Usando LibreTranslate LOCAL - otimizando para velocidade
[translationService.translateBatch] 📦 Lote 1/3
[translationService.translate] Traduzindo: "Hello..." de en para pt
[translationService.translate] ✓ Tradução sucesso
```

## Parar LibreTranslate

```bash
# Com Docker Compose
docker-compose down

# Com Docker direto
docker stop libretranslate
docker rm libretranslate
```

## Troubleshooting

### "Conexão recusada"
```bash
# Verificar se o container está rodando
docker ps

# Se não aparecer, reinicie
docker-compose up -d
```

### "Erro na API"
```bash
# Verificar logs do container
docker logs libretranslate

# Aumentar espera e tentar novamente
docker-compose restart libretranslate
sleep 30
# Depois tente novamente
```

### Ainda está lento
```
1. Aumentar WORKERS/THREADS em docker-compose.yml
2. Verificar se tem CPU/RAM disponível
3. Considerar usar uma máquina mais potente
```

---

## Comparação Final

| Feature | Local | Público |
|---------|-------|---------|
| **Velocidade** | ⚡⚡⚡ Ultra rápido | 🐢 Muito lento |
| **Confiabilidade** | ✅ 100% | ⚠️ ~50% (rate limit) |
| **Custo** | 🆓 Grátis | 🆓 Grátis |
| **Setup** | 5 min (Docker) | Instantâneo |
| **EPUBs grandes** | ✅ Perfeito | ❌ Falha |

**Recomendação: Use LibreTranslate Local para qualquer uso além de testes!**
