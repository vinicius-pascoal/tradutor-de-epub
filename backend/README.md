# Backend - Tradutor de EPUB

Backend do projeto Tradutor de EPUB, desenvolvido com Node.js e Express.

## 🚀 Tecnologias

- Node.js
- Express
- Multer (upload de arquivos)
- JSZip (manipulação de EPUB)
- Franc (detecção de idioma)
- LibreTranslate (tradução)

## 📋 Pré-requisitos

- Node.js 16+ instalado
- npm ou yarn

## 🔧 Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` conforme necessário.

## 🎮 Como usar

### Modo desenvolvimento:
```bash
npm run dev
```

### Modo produção:
```bash
npm start
```

O servidor estará rodando em `http://localhost:3001`

## 📡 Endpoints da API

### Health Check
- **GET** `/api/health` - Verifica se o servidor está rodando

### Upload de EPUB
- **POST** `/api/epub/upload` - Faz upload de um arquivo EPUB
  - Body: `multipart/form-data`
  - Campo: `epub` (arquivo)

### Detectar Idioma
- **POST** `/api/epub/detect-language` - Detecta o idioma do EPUB
  - Body: `{ "filename": "nome-do-arquivo.epub" }`

### Traduzir EPUB
- **POST** `/api/epub/translate` - Traduz o EPUB
  - Body: 
  ```json
  {
    "filename": "nome-do-arquivo.epub",
    "targetLanguage": "pt",
    "sourceLanguage": "en"
  }
  ```

### Download
- **GET** `/api/epub/download/:filename` - Baixa o EPUB traduzido

### Idiomas Suportados
- **GET** `/api/epub/languages` - Lista todos os idiomas disponíveis

## 📁 Estrutura de Pastas

```
backend/
├── src/
│   ├── controllers/     # Controladores das rotas
│   ├── routes/          # Definição das rotas
│   ├── services/        # Lógica de negócio
│   └── server.js        # Arquivo principal
├── uploads/             # Arquivos temporários (criado automaticamente)
├── .env.example         # Exemplo de variáveis de ambiente
├── .gitignore
└── package.json
```

## 🔐 Variáveis de Ambiente

- `PORT` - Porta do servidor (padrão: 3001)
- `NODE_ENV` - Ambiente de execução
- `LIBRE_TRANSLATE_URL` - URL da API LibreTranslate
- `MAX_FILE_SIZE` - Tamanho máximo de arquivo em MB

## 🌐 Serviço de Tradução

Por padrão, o projeto usa LibreTranslate (gratuito). Você pode:
- Usar a instância pública: `https://libretranslate.com`
- Instalar localmente: `https://github.com/LibreTranslate/LibreTranslate`
- Substituir por Google Translate API (configuração necessária)

## 📝 Notas

- Arquivos EPUB são temporariamente armazenados na pasta `uploads/`
- O tamanho máximo padrão de arquivo é 50MB
- A tradução preserva a formatação HTML original do EPUB
