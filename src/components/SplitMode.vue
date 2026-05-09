<template>
  <div class="split-mode">
    <div class="split-panel left-panel">
      <div class="panel-label">源码</div>
      <SourceMode 
        :modelValue="modelValue" 
        @update:modelValue="emit('update:modelValue', $event)"
        @cursor-change="emit('cursor-change', $event)"
      />
    </div>
    <div class="split-divider"></div>
    <div class="split-panel right-panel">
      <div class="panel-label">预览</div>
      <div class="preview-container" v-html="renderedContent"></div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { marked } from 'marked';
import SourceMode from './SourceMode.vue';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue', 'cursor-change']);

const renderedContent = computed(() => {
  return marked(props.modelValue || '');
});
</script>

<style scoped>
.split-mode {
  display: flex;
  width: 100%;
  height: 100%;
  background: #272822;
}

.split-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.panel-label {
  position: absolute;
  top: 8px;
  right: 12px;
  font-size: 11px;
  color: #75715e;
  background: rgba(30, 31, 28, 0.8);
  padding: 2px 8px;
  border-radius: 4px;
  z-index: 10;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.split-divider {
  width: 1px;
  background: #1e1f1c;
}

.preview-container {
  flex: 1;
  padding: 16px 24px;
  overflow-y: auto;
  color: #f8f8f2;
  font-size: 14px;
  line-height: 1.8;
}

.preview-container :deep(h1),
.preview-container :deep(h2),
.preview-container :deep(h3),
.preview-container :deep(h4),
.preview-container :deep(h5),
.preview-container :deep(h6) {
  color: #f92672;
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.3;
}

.preview-container :deep(h1) { font-size: 2em; border-bottom: 1px solid rgba(249, 38, 114, 0.3); padding-bottom: 8px; }
.preview-container :deep(h2) { font-size: 1.5em; border-bottom: 1px solid rgba(249, 38, 114, 0.2); padding-bottom: 6px; }
.preview-container :deep(h3) { font-size: 1.25em; }

.preview-container :deep(p) {
  margin: 16px 0;
}

.preview-container :deep(ul),
.preview-container :deep(ol) {
  padding-left: 24px;
  margin: 16px 0;
}

.preview-container :deep(li) {
  margin: 8px 0;
}

.preview-container :deep(code) {
  background: #1e1f1c;
  color: #a6e22e;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: Consolas, Monaco, monospace;
  font-size: 0.9em;
}

.preview-container :deep(pre) {
  background: #1e1f1c;
  padding: 16px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 16px 0;
}

.preview-container :deep(pre code) {
  background: transparent;
  padding: 0;
}

.preview-container :deep(blockquote) {
  border-left: 4px solid #f92672;
  padding-left: 16px;
  margin: 16px 0;
  color: #75715e;
  font-style: italic;
}

.preview-container :deep(a) {
  color: #ae81ff;
  text-decoration: none;
}

.preview-container :deep(a:hover) {
  text-decoration: underline;
}

.preview-container :deep(hr) {
  border: none;
  border-top: 1px solid #75715e;
  margin: 24px 0;
}

.preview-container :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 16px 0;
}

.preview-container :deep(th),
.preview-container :deep(td) {
  border: 1px solid #75715e;
  padding: 8px 12px;
  text-align: left;
}

.preview-container :deep(th) {
  background: #1e1f1c;
  color: #f92672;
}
</style>
