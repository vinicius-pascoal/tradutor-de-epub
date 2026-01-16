const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const epubController = require('../controllers/epubController');

// Configuração do multer para upload de arquivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: (process.env.MAX_FILE_SIZE || 50) * 1024 * 1024 // MB para bytes
  },
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() === '.epub') {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos .epub são permitidos!'));
    }
  }
});

// Rotas
router.post('/upload', upload.single('epub'), epubController.uploadEpub);
router.post('/detect-language', epubController.detectLanguage);
router.post('/translate', epubController.translateEpub);
router.get('/download/:filename', epubController.downloadEpub);
router.get('/languages', epubController.getSupportedLanguages);

module.exports = router;
