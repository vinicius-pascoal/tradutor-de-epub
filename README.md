# Tradutor de EPUB

Aplicação completa para tradução de e-books no formato EPUB, com detecção automática de idioma e suporte para mais de 30 idiomas.

## 📚 Sobre o Projeto

Este projeto permite que usuários façam upload de arquivos EPUB, detectem automaticamente o idioma do conteúdo e traduzam para o idioma de sua escolha, mantendo a formatação original do e-book.

## 🏗️ Arquitetura

O projeto é dividido em duas partes principais:

### Frontend
- **Tecnologia**: Next.js 14, React, TypeScript, Tailwind CSS
- **Porta**: 3000
- **Funcionalidades**:
  - Interface moderna e responsiva
  - Upload de arquivos via drag-and-drop
  - Seleção de idioma de destino
  - Download do arquivo traduzido
  - Modo escuro automático

### Backend
- **Tecnologia**: Node.js, Express
- **Porta**: 3001
- **Funcionalidades**:
  - API RESTful
  - Processamento de arquivos EPUB
  - Detecção de idioma usando Franc
  - Tradução usando LibreTranslate
  - Preservação da estrutura HTML do EPUB

## 🚀 Como Começar

### Pré-requisitos

- Node.js 16 ou superior
- npm ou yarn

### Instalação

1. Clone o repositório:
```bash
git clone <url-do-repositorio>
cd tradutor-de-epub
```

2. Instale as dependências do backend:
```bash
cd backend
npm install
cp .env.example .env
```

> ⚠️ **IMPORTANTE**: A API pública do LibreTranslate tem rate limiting muito agressivo. Para **traduzir arquivos grandes RAPIDAMENTE**, recomenda-se instalar o LibreTranslate localmente. Veja [LIBRETRANSLATE-LOCAL.md](LIBRETRANSLATE-LOCAL.md) para mais detalhes.
>
> **Diferença de performance:**
> - 🐢 API Pública: ~1-2 minutos por EPUB + muitas falhas
> - ⚡ LibreTranslate Local: ~10-20 segundos por EPUB + 100% confiável

3. Instale as dependências do frontend:
```bash
cd ../frontend
npm install
cp .env.local.example .env.local
```

### Executando o Projeto

#### Backend

```bash
cd backend
npm run dev
```

O servidor backend estará rodando em `http://localhost:3001`

#### Frontend

```bash
cd frontend
npm run dev
```

O aplicativo frontend estará disponível em `http://localhost:3000`

## 🌍 Idiomas Suportados

O sistema suporta mais de 30 idiomas, incluindo:

- Português (pt)
- English (en)
- Español (es)
- Français (fr)
- Deutsch (de)
- Italiano (it)
- 日本語 (ja)
- 한국어 (ko)
- 中文 (zh)
- Русский (ru)
- العربية (ar)
- E muitos outros...

## 📖 Como Usar

1. **Upload**: Arraste um arquivo .epub ou clique para selecionar
2. **Detecção**: O sistema detecta automaticamente o idioma do livro
3. **Seleção**: Escolha o idioma para qual deseja traduzir
4. **Tradução**: Clique em "Iniciar Tradução" e aguarde
5. **Download**: Baixe o arquivo traduzido quando concluído

## 🔧 Configuração

### Backend

Edite o arquivo `backend/.env`:

```env
PORT=3001
LIBRE_TRANSLATE_URL=https://libretranslate.com
MAX_FILE_SIZE=50
```

### Frontend

Edite o arquivo `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 📁 Estrutura do Projeto

```
tradutor-de-epub/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Controladores das rotas
│   │   ├── routes/          # Definição das rotas
│   │   ├── services/        # Lógica de negócio
│   │   └── server.js        # Servidor Express
│   ├── uploads/             # Arquivos temporários
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
└── frontend/
    ├── src/
    │   ├── app/             # Páginas Next.js
    │   └── components/      # Componentes React
    ├── public/              # Arquivos estáticos
    ├── .env.local.example
    ├── package.json
    └── README.md
```

## 🛠️ Tecnologias Utilizadas

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Axios
- React Dropzone
- Lucide React

### Backend
- Node.js
- Express
- Multer (upload)
- JSZip (manipulação EPUB)
- Franc (detecção de idioma)
- xml2js
- LibreTranslate (tradução)

## 🔐 Serviço de Tradução

Por padrão, o projeto usa **LibreTranslate**, um serviço de tradução gratuito e open-source.

### Opções:

1. **LibreTranslate Público** (padrão): `https://libretranslate.com`
2. **LibreTranslate Local**: Instale localmente para melhor performance
3. **Google Translate API**: Requer configuração e chave de API

Para instalar LibreTranslate localmente:
```bash
pip install libretranslate
libretranslate
```

## 📝 Limitações

- Tamanho máximo de arquivo: 50MB (configurável)
- A tradução pode levar alguns minutos para livros grandes
- A qualidade da tradução depende do serviço utilizado
- Requer conexão com a internet (para serviços de tradução online)

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:

1. Fazer um fork do projeto
2. Criar uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commitar suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abrir um Pull Request

## 📄 Licença

Este projeto está sob a licença ISC.

## 🐛 Problemas Conhecidos

- A tradução de livros muito grandes pode ser lenta
- Alguns caracteres especiais podem não ser traduzidos corretamente
- A formatação complexa pode ocasionalmente ser afetada

## 🔮 Roadmap

- [ ] Suporte para múltiplos arquivos em lote
- [ ] Cache de traduções para melhor performance
- [ ] Prévia do conteúdo traduzido
- [ ] Suporte para outros formatos (PDF, MOBI)
- [ ] Sistema de autenticação de usuários
- [ ] Histórico de traduções
- [ ] Opção de escolher diferentes serviços de tradução

## 📧 Contato

Para dúvidas ou sugestões, abra uma issue no repositório.
