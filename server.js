import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const NOTES_DIR = path.join(__dirname, 'notes');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'dist')));

// 确保notes目录存在
if (!fs.existsSync(NOTES_DIR)) {
  fs.mkdirSync(NOTES_DIR, { recursive: true });
}

// 获取文件列表
app.get('/api/files', (req, res) => {
  try {
    const files = fs.readdirSync(NOTES_DIR)
      .filter(file => file.endsWith('.md'))
      .map(file => ({
        name: file,
        mtime: fs.statSync(path.join(NOTES_DIR, file)).mtime
      }))
      .sort((a, b) => b.mtime - a.mtime);
    
    res.json({ files: files.map(f => f.name) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 读取单个文件
app.get('/api/file/:name', (req, res) => {
  try {
    const filename = req.params.name;
    if (!filename.endsWith('.md')) {
      return res.status(400).json({ error: 'Invalid file type' });
    }
    
    const filepath = path.join(NOTES_DIR, filename);
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    const content = fs.readFileSync(filepath, 'utf-8');
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 保存文件
app.post('/api/save', (req, res) => {
  try {
    const { filename, content } = req.body;
    if (!filename || !filename.endsWith('.md')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    
    const filepath = path.join(NOTES_DIR, filename);
    fs.writeFileSync(filepath, content, 'utf-8');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Web-Notes backend server running on http://localhost:${PORT}`);
});
