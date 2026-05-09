# Vue 3 开发笔记

## 组合式 API 基础

### ref 和 reactive

```vue
<script setup>
import { ref, reactive } from 'vue'

// 基础响应式数据
const count = ref(0)
const state = reactive({
  name: 'Web-Notes',
  version: '1.0.0'
})

const increment = () => {
  count.value++
}
</script>
```

### 计算属性

```javascript
import { computed } from 'vue'

const doubleCount = computed(() => count.value * 2)
```

---

## 生命周期钩子

| 钩子 | 说明 |
|------|------|
| `onMounted` | 组件挂载后调用 |
| `onUpdated` | DOM 更新后调用 |
| `onUnmounted` | 组件卸载前调用 |

---

## 组件通信

### Props 定义

```javascript
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})
```

### Emits 定义

```javascript
const emit = defineEmits(['update:modelValue'])
emit('update:modelValue', newValue)
```

> **提示**：使用 `v-model` 语法糖可以简化双向绑定
