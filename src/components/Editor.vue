<template>
  <div class="editor-container">
    <div class="editor-toolbar">
      <div class="mode-buttons">
        <button 
          class="mode-btn" 
          :class="{ active: mode === 'source' }"
          @click="setMode('source')"
          title="源码模式 (Ctrl+E)"
        >
          源码
        </button>
        <button 
          class="mode-btn" 
          :class="{ active: mode === 'split' }"
          @click="setMode('split')"
          title="双栏模式 (Ctrl+E)"
        >
          双栏
        </button>
        <button 
          class="mode-btn" 
          :class="{ active: mode === 'wysiwyg' }"
          @click="setMode('wysiwyg')"
          title="所见即所得 (Ctrl+E)"
        >
          富文本
        </button>
      </div>
      <div class="toolbar-info">
        <span v-if="cursorPosition" class="cursor-info">
          行 {{ cursorPosition.line }}, 列 {{ cursorPosition.column }}
        </span>
      </div>
    </div>
    <div class="editor-content">
      <SourceMode 
        v-if="mode === 'source'"
        v-model="content"
        @cursor-change="handleCursorChange"
      />
      <SplitMode 
        v-else-if="mode === 'split'"
        v-model="content"
        @cursor-change="handleCursorChange"
      />
      <WYSIWYGMode 
        v-else-if="mode === 'wysiwyg'"
        v-model="content"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import SourceMode from './SourceMode.vue';
import SplitMode from './SplitMode.vue';
import WYSIWYGMode from './WYSIWYGMode.vue';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  defaultMode: {
    type: String,
    default: 'split'
  }
});

const emit = defineEmits(['update:modelValue', 'mode-change']);

const mode = ref(props.defaultMode);
const content = ref(props.modelValue);
const cursorPosition = ref(null);

const modes = ['source', 'split', 'wysiwyg'];

const setMode = (newMode) => {
  mode.value = newMode;
  emit('mode-change', newMode);
};

const cycleMode = () => {
  const currentIndex = modes.indexOf(mode.value);
  const nextIndex = (currentIndex + 1) % modes.length;
  setMode(modes[nextIndex]);
};

const handleCursorChange = (pos) => {
  cursorPosition.value = pos;
};

watch(() => props.modelValue, (newVal) => {
  if (newVal !== content.value) {
    content.value = newVal;
  }
});

watch(content, (newVal) => {
  emit('update:modelValue', newVal);
});

const handleKeydown = (e) => {
  // Ctrl+E 循环切换模式
  if (e.ctrlKey && e.key === 'e') {
    e.preventDefault();
    cycleMode();
  }
};

onMounted(() => {
  document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.editor-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #272822;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: #1e1f1c;
  border-bottom: 1px solid #272822;
}

.mode-buttons {
  display: flex;
  gap: 4px;
}

.mode-btn {
  padding: 6px 14px;
  border: none;
  background: transparent;
  color: #75715e;
  cursor: pointer;
  border-radius: 4px;
  font-size: 13px;
  transition: all 0.2s;
}

.mode-btn:hover {
  background: rgba(249, 38, 114, 0.1);
  color: #f8f8f2;
}

.mode-btn.active {
  background: #f92672;
  color: #fff;
}

.toolbar-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cursor-info {
  font-size: 12px;
  color: #75715e;
}

.editor-content {
  flex: 1;
  overflow: hidden;
}
</style>
