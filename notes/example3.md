Vue 3 开发笔记3组合式 API 基础 ref 和 reactive

计算属性 import { computed } from 'vue'

### const doubleCount = computed(() => count.value * 2)

生命周期钩子 钩子 说明 onMounted 组件挂载后调用 onUpdated DOM 更新后调用 onUnmounted 组件卸载前调用 组件通信 Props 定义 const props = defineProps({ modelValue: { type: String, default: '' } })

Emits 定义 const emit = defineEmits(['update:modelValue']) emit('update:modelValue', newValue)

提示：使用 v-model 语法糖可以简化双向绑定