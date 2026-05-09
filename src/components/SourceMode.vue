<template>
  <div class="source-mode" ref="containerRef"></div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers } from '@codemirror/view';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue', 'cursor-change']);

const containerRef = ref(null);
let editorView = null;

const monokaiTheme = EditorView.theme({
  '&': {
    backgroundColor: '#272822',
    color: '#f8f8f2',
    height: '100%',
    fontSize: '14px',
  },
  '.cm-scroller': {
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    lineHeight: '1.6',
  },
  '.cm-content': {
    padding: '16px',
    caretColor: '#f8f8f2',
  },
  '.cm-cursor': {
    borderLeftColor: '#f8f8f2',
  },
  '.cm-line': {
    padding: '0 4px',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(248, 248, 242, 0.05)',
  },
  '.cm-gutters': {
    backgroundColor: '#272822',
    color: '#75715e',
    border: 'none',
    padding: '0 8px',
  },
  '.cm-lineNumbers': {
    minWidth: '40px',
  },
  '.cm-selectionBackground': {
    backgroundColor: 'rgba(249, 38, 114, 0.3) !important',
  },
  '.cm-selectionMatch': {
    backgroundColor: 'rgba(249, 38, 114, 0.2)',
  },
}, { dark: true });

const updateListener = EditorView.updateListener.of((update) => {
  if (update.docChanged) {
    const content = update.state.doc.toString();
    emit('update:modelValue', content);
  }
  if (update.selectionSet) {
    const pos = update.state.selection.main.head;
    const line = update.state.doc.lineAt(pos);
    emit('cursor-change', { line: line.number, column: pos - line.from + 1 });
  }
});

onMounted(() => {
  const state = EditorState.create({
    doc: props.modelValue,
    extensions: [
      lineNumbers(),
      markdown(),
      oneDark,
      monokaiTheme,
      updateListener,
      EditorView.lineWrapping,
    ]
  });
  
  editorView = new EditorView({
    state,
    parent: containerRef.value
  });
});

watch(() => props.modelValue, (newVal) => {
  if (editorView && newVal !== editorView.state.doc.toString()) {
    editorView.dispatch({
      changes: {
        from: 0,
        to: editorView.state.doc.length,
        insert: newVal
      }
    });
  }
});

onUnmounted(() => {
  if (editorView) {
    editorView.destroy();
  }
});

defineExpose({
  getEditor: () => editorView
});
</script>

<style scoped>
.source-mode {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
