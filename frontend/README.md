# Frontend - Tradutor de EPUB

Frontend do projeto Tradutor de EPUB, desenvolvido com Next.js 14 e Tailwind CSS.

## 🚀 Tecnologias

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Axios
- React Dropzone
- Lucide React (ícones)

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
cp .env.local.example .env.local
```

Edite o arquivo `.env.local` para apontar para sua API backend.

## 🎮 Como usar

### Modo desenvolvimento:
```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:3000`

### Build para produção:
```bash
npm run build
npm start
```

## 🎨 Funcionalidades

- ✅ Upload de arquivos EPUB via drag-and-drop
- ✅ Detecção automática de idioma
- ✅ Seleção de idioma de destino
- ✅ Interface responsiva e moderna
- ✅ Modo escuro automático
- ✅ Feedback visual durante o processo
- ✅ Download do arquivo traduzido

## 📁 Estrutura de Pastas

```
frontend/
├── src/
│   ├── app/
│   │   ├── globals.css      # Estilos globais
│   │   ├── layout.tsx       # Layout principal
│   │   └── page.tsx         # Página inicial
│   └── components/
│       ├── FileUpload.tsx          # Componente de upload
│       ├── LanguageSelector.tsx    # Seletor de idiomas
│       └── TranslationProgress.tsx # Barra de progresso
├── public/                  # Arquivos estáticos
├── .env.local.example      # Exemplo de variáveis de ambiente
├── next.config.js          # Configuração do Next.js
├── tailwind.config.js      # Configuração do Tailwind
├── tsconfig.json           # Configuração do TypeScript
└── package.json
```

## 🎨 Personalização

### Cores do Tema

As cores principais podem ser personalizadas no [tailwind.config.js](tailwind.config.js):

```js
theme: {
  extend: {
    colors: {
      primary: {
        // Customize aqui
      },
    },
  },
}
```

### API Backend

Configure a URL da API no arquivo `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 📱 Responsividade

O layout foi desenvolvido para funcionar perfeitamente em:
- 📱 Dispositivos móveis (320px+)
- 💻 Tablets (768px+)
- 🖥️ Desktops (1024px+)

## 🌙 Modo Escuro

O tema escuro é ativado automaticamente baseado nas preferências do sistema operacional do usuário.

## 🔍 Scripts Disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Cria o build de produção
- `npm start` - Inicia o servidor de produção
- `npm run lint` - Executa o linter

## 🤝 Integração com Backend

O frontend se comunica com o backend através dos seguintes endpoints:

- `POST /api/epub/upload` - Upload de arquivo
- `POST /api/epub/detect-language` - Detecção de idioma
- `POST /api/epub/translate` - Tradução do arquivo
- `GET /api/epub/download/:filename` - Download do arquivo traduzido
- `GET /api/epub/languages` - Lista de idiomas disponíveis
