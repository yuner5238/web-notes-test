<template>
  <div class="file-list">
    <div class="file-list-header">笔记文件</div>
    <div class="file-items">
      <div 
        v-for="file in files" 
        :key="file"
        class="file-item"
        :class="{ active: file === currentFile }"
        @click="selectFile(file)"
      >
        <span class="file-icon">📄</span>
        <span class="file-name">{{ file }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  files: {
    type: Array,
    default: () => []
  },
  currentFile: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['select']);

const selectFile = (file) => {
  emit('select', file);
};
</script>

<style scoped>
.file-list {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #1e1f1c;
  color: #f8f8f2;
}

.file-list-header {
  padding: 12px 16px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #75715e;
  border-bottom: 1px solid #272822;
}

.file-items {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  cursor: pointer;
  transition: background 0.15s;
  font-size: 13px;
}

.file-item:hover {
  background: rgba(249, 38, 114, 0.1);
}

.file-item.active {
  background: rgba(249, 38, 114, 0.2);
  border-left: 3px solid #f92672;
}

.file-icon {
  font-size: 14px;
}

.file-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
