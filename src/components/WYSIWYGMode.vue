<template>
  <div class="wysiwyg-mode">
    <div 
      class="wysiwyg-editor"
      contenteditable="true"
      ref="editorRef"
      @input="handleInput"
      @keydown="handleKeydown"
      @paste="handlePaste"
    ></div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue';
import { marked } from 'marked';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue']);

const editorRef = ref(null);
let isComposing = false;
let isExternalUpdate = false;

// 外部更新时（加载文件）渲染 Markdown
watch(() => props.modelValue, (newVal) => {
  if (editorRef.value && isExternalUpdate) {
    editorRef.value.innerHTML = marked(newVal || '');
  }
  isExternalUpdate = false;
});

// 获取光标在渲染文本中的位置
const getCursorTextPos = () => {
  const selection = window.getSelection();
  if (!selection.rangeCount) return 0;
  
  const range = selection.getRangeAt(0);
  const preRange = document.createRange();
  preRange.selectNodeContents(editorRef.value);
  preRange.setEnd(range.startContainer, range.startOffset);
  return preRange.toString().length;
};

// 设置光标到指定文本位置
const setCursorTextPos = (pos) => {
  if (!editorRef.value) return;
  
  const walker = document.createTreeWalker(editorRef.value, NodeFilter.SHOW_TEXT);
  let currentPos = 0;
  let node;
  
  while (node = walker.nextNode()) {
    if (currentPos + node.length >= pos) {
      const range = document.createRange();
      range.setStart(node, Math.min(pos - currentPos, node.length));
      range.collapse(true);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      return;
    }
    currentPos += node.length;
  }
};

// 处理输入 - 提取纯文本作为 Markdown 源码
const handleInput = async () => {
  if (isComposing || !editorRef.value) return;
  
  const currentText = editorRef.value.innerText;
  const cursorPos = getCursorTextPos();
  
  // 发射纯文本作为 Markdown 源码
  emit('update:modelValue', currentText);
  
  // 重新渲染后恢复光标
  await nextTick();
  editorRef.value.innerHTML = marked(currentText);
  setCursorTextPos(cursorPos);
};

const handleKeydown = (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    document.execCommand('insertText', false, '  ');
  }
};

const handlePaste = (e) => {
  e.preventDefault();
  const text = e.clipboardData.getData('text/plain');
  document.execCommand('insertText', false, text);
};

onMounted(() => {
  if (editorRef.value) {
    editorRef.value.innerHTML = marked(props.modelValue || '');
  }
  isExternalUpdate = true;
});
</script>

<style scoped>
.wysiwyg-mode {
  width: 100%;
  height: 100%;
  background: #272822;
  overflow: hidden;
}

.wysiwyg-editor {
  width: 100%;
  height: 100%;
  padding: 24px 32px;
  overflow-y: auto;
  color: #f8f8f2;
  font-size: 15px;
  line-height: 1.8;
  outline: none;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.wysiwyg-editor:focus {
  outline: none;
}

.wysiwyg-editor :deep(h1),
.wysiwyg-editor :deep(h2),
.wysiwyg-editor :deep(h3),
.wysiwyg-editor :deep(h4),
.wysiwyg-editor :deep(h5),
.wysiwyg-editor :deep(h6) {
  color: #f92672;
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.3;
}

.wysiwyg-editor :deep(h1) { font-size: 2em; border-bottom: 1px solid rgba(249, 38, 114, 0.3); padding-bottom: 8px; }
.wysiwyg-editor :deep(h2) { font-size: 1.5em; border-bottom: 1px solid rgba(249, 38, 114, 0.2); padding-bottom: 6px; }
.wysiwyg-editor :deep(h3) { font-size: 1.25em; }

.wysiwyg-editor :deep(p) {
  margin: 16px 0;
}

.wysiwyg-editor :deep(ul),
.wysiwyg-editor :deep(ol) {
  padding-left: 24px;
  margin: 16px 0;
}

.wysiwyg-editor :deep(li) {
  margin: 8px 0;
}

.wysiwyg-editor :deep(code) {
  background: #1e1f1c;
  color: #a6e22e;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: Consolas, Monaco, monospace;
  font-size: 0.9em;
}

.wysiwyg-editor :deep(pre) {
  background: #1e1f1c;
  padding: 16px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 16px 0;
}

.wysiwyg-editor :deep(pre code) {
  background: transparent;
  padding: 0;
}

.wysiwyg-editor :deep(blockquote) {
  border-left: 4px solid #f92672;
  padding-left: 16px;
  margin: 16px 0;
  color: #75715e;
  font-style: italic;
}

.wysiwyg-editor :deep(a) {
  color: #ae81ff;
  text-decoration: none;
}

.wysiwyg-editor :deep(a:hover) {
  text-decoration: underline;
}

.wysiwyg-editor :deep(hr) {
  border: none;
  border-top: 1px solid #75715e;
  margin: 24px 0;
}

.wysiwyg-editor :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 16px 0;
}

.wysiwyg-editor :deep(th),
.wysiwyg-editor :deep(td) {
  border: 1px solid #75715e;
  padding: 8px 12px;
  text-align: left;
}

.wysiwyg-editor :deep(th) {
  background: #1e1f1c;
  color: #f92672;
}
</style>
