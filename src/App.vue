<template>
  <div class="app">
    <div class="sidebar">
      <div class="app-header">
        <h1 class="app-title">Web-Notes</h1>
        <p class="app-subtitle">保真版编辑器</p>
      </div>
      <FileList 
        :files="files" 
        :currentFile="currentFile"
        @select="handleFileSelect"
      />
    </div>
    <div class="main-area">
      <div class="top-bar">
        <div class="file-info">
          <span class="file-name">{{ currentFile || '未选择文件' }}</span>
        </div>
        <div class="top-bar-actions">
          <div class="save-status" :class="{ saved: isSaved }">
            <span class="status-dot"></span>
            <span class="status-text">{{ isSaved ? '已保存' : '未保存' }}</span>
          </div>
          <div v-if="saveError" class="save-error">{{ saveError }}</div>
          <button class="save-btn" @click="saveFile" :disabled="isSaved">
            💾 保存 (Ctrl+S)
          </button>
        </div>
      </div>
      <div class="editor-area">
        <Editor 
          v-if="currentFile"
          v-model="currentContent"
          @update:modelValue="handleContentChange"
          defaultMode="split"
        />
        <div v-else class="empty-state">
          <div class="empty-icon">📝</div>
          <h2>选择一个笔记文件开始编辑</h2>
          <p>从左侧列表选择文件，或创建新的Markdown文件</p>
        </div>
      </div>
    </div>
    
    <!-- 未保存确认对话框 -->
    <div v-if="showConfirmDialog" class="dialog-overlay">
      <div class="dialog">
        <h3 class="dialog-title">⚠️ 文件未保存</h3>
        <p class="dialog-message">当前文件有未保存的更改，是否继续切换？</p>
        <div class="dialog-buttons">
          <button class="dialog-btn secondary" @click="cancelSwitch">取消</button>
          <button class="dialog-btn primary" @click="confirmSwitch">继续切换</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import FileList from './components/FileList.vue';
import Editor from './components/Editor.vue';

const files = ref([]);
const currentFile = ref('');
const currentContent = ref('');
const isSaved = ref(true);
const showConfirmDialog = ref(false);
const pendingFile = ref('');
const saveError = ref('');

// 加载文件列表
const loadFiles = async () => {
  try {
    const res = await fetch('/api/files');
    const data = await res.json();
    files.value = data.files || [];
    
    // 默认打开第一个文件
    if (files.value.length > 0 && !currentFile.value) {
      loadFile(files.value[0]);
    }
  } catch (err) {
    console.error('加载文件列表失败:', err);
  }
};

// 加载单个文件
const loadFile = async (filename) => {
  try {
    const res = await fetch(`/api/file/${encodeURIComponent(filename)}`);
    const data = await res.json();
    currentContent.value = data.content || '';
    currentFile.value = filename;
    isSaved.value = true;
  } catch (err) {
    console.error('加载文件失败:', err);
  }
};

// 处理文件选择
const handleFileSelect = (filename) => {
  if (filename === currentFile.value) return;
  
  if (!isSaved.value) {
    pendingFile.value = filename;
    showConfirmDialog.value = true;
  } else {
    loadFile(filename);
  }
};

// 确认切换文件
const confirmSwitch = () => {
  showConfirmDialog.value = false;
  loadFile(pendingFile.value);
  pendingFile.value = '';
};

// 取消切换
const cancelSwitch = () => {
  showConfirmDialog.value = false;
  pendingFile.value = '';
};

// 处理内容变更
const handleContentChange = () => {
  isSaved.value = false;
};

// 保存文件
const saveFile = async () => {
  if (!currentFile.value) return;
  
  try {
    saveError.value = '';
    const res = await fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: currentFile.value,
        content: currentContent.value
      })
    });
    
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || '保存失败');
    }
    
    isSaved.value = true;
  } catch (err) {
    console.error('保存失败:', err);
    saveError.value = err.message;
    setTimeout(() => { saveError.value = ''; }, 3000);
  }
};

// 键盘快捷键
const handleKeydown = (e) => {
  // Ctrl+S 保存
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    saveFile();
  }
};

// 页面关闭前提示
const handleBeforeUnload = (e) => {
  if (!isSaved.value) {
    e.preventDefault();
    e.returnValue = '文件有未保存的更改，确定要离开吗？';
    return e.returnValue;
  }
};

onMounted(() => {
  loadFiles();
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('beforeunload', handleBeforeUnload);
});

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('beforeunload', handleBeforeUnload);
});
</script>

<style scoped>
.app {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.sidebar {
  width: 240px;
  display: flex;
  flex-direction: column;
  background: #1e1f1c;
  border-right: 1px solid #272822;
}

.app-header {
  padding: 20px 16px;
  border-bottom: 1px solid #272822;
}

.app-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #f92672;
  letter-spacing: -0.5px;
}

.app-subtitle {
  margin: 4px 0 0;
  font-size: 12px;
  color: #75715e;
}

.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #272822;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: #1e1f1c;
  border-bottom: 1px solid #272822;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-name {
  font-size: 14px;
  color: #f8f8f2;
  font-weight: 500;
}

.top-bar-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.save-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #ff4d4f;
}

.save-status.saved {
  color: #52c41a;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff4d4f;
}

.save-status.saved .status-dot {
  background: #52c41a;
}

.status-text {
  font-weight: 500;
}

.save-btn {
  padding: 8px 16px;
  background: #f92672;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.save-btn:hover:not(:disabled) {
  background: #ff4d8a;
  transform: translateY(-1px);
}

.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.save-error {
  color: #ff4d4f;
  font-size: 12px;
  padding: 4px 8px;
  background: rgba(255, 77, 79, 0.1);
  border-radius: 4px;
}

.editor-area {
  flex: 1;
  overflow: hidden;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #75715e;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state h2 {
  margin: 0 0 8px;
  font-size: 20px;
  color: #f8f8f2;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

/* 对话框样式 */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: #1e1f1c;
  border-radius: 8px;
  padding: 24px;
  min-width: 360px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
}

.dialog-title {
  margin: 0 0 12px;
  font-size: 18px;
  color: #f8f8f2;
}

.dialog-message {
  margin: 0 0 20px;
  font-size: 14px;
  color: #75715e;
}

.dialog-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.dialog-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.dialog-btn.secondary {
  background: transparent;
  border: 1px solid #75715e;
  color: #75715e;
}

.dialog-btn.secondary:hover {
  border-color: #f8f8f2;
  color: #f8f8f2;
}

.dialog-btn.primary {
  background: #f92672;
  border: none;
  color: #fff;
}

.dialog-btn.primary:hover {
  background: #ff4d8a;
}
</style>
