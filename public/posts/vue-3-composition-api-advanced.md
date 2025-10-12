# Vue 3 Composition API 进阶技巧与最佳实践

## 引言

Vue 3 的 Composition API（组合式 API）彻底改变了我们组织和复用代码的方式。它解决了 Vue 2 Options API 在大型项目中遇到的逻辑分散和难以维护的问题。本文将分享一些在实际项目中应用 Composition API 的进阶技巧和最佳实践，帮助你编写更清晰、更高效的 Vue 3 应用。

## 响应式系统的进阶应用

### `watch` vs `watchEffect`

选择正确的侦听器至关重要。

- **`watch`**：
  - **懒执行**：默认情况下，仅在侦听的源发生变化时才执行。
  - **显式依赖**：需要明确指定要侦听的响应式源。
  - **访问新旧值**：可以同时访问到变化前后的值。
  - **适用场景**：执行异步操作、需要精确控制副作用的执行时机、或者需要比较新旧值时。

- **`watchEffect`**：
  - **立即执行**：创建时会立即执行一次，然后自动追踪其依赖。
  - **自动依赖追踪**：无需指定依赖源，它会自动收集函数体内所有响应式依赖。
  - **适用场景**：需要根据响应式状态自动执行副作用，且不需要关心具体哪个状态变化时。

```typescript
import { ref, watch, watchEffect } from 'vue';

const userId = ref(1);
const userData = ref(null);

// watch: 精确控制
watch(userId, async (newId, oldId) => {
  console.log(`User ID changed from ${oldId} to ${newId}`);
  const response = await fetch(`/api/users/${newId}`);
  userData.value = await response.json();
}, { immediate: true }); // 使用 immediate: true 模拟首次加载

// watchEffect: 自动追踪
watchEffect(async () => {
  console.log(`Fetching data for user ID: ${userId.value}`);
  const response = await fetch(`/api/users/${userId.value}`);
  userData.value = await response.json();
});
```

### `computed` 的高级用法

`computed` 不仅仅是模板中简单的计算属性。

- **缓存复杂计算**：对于计算成本高的操作，`computed` 的缓存机制可以避免不必要的重复计算。
- **派生状态**：从多个响应式源派生出新的状态，使代码更具声明性。

```typescript
import { ref, computed } from 'vue';

const firstName = ref('John');
const lastName = ref('Doe');

// 派生出 fullName
const fullName = computed(() => `${firstName.value} ${lastName.value}`);

// 从 fullName 派生出 initials
const initials = computed(() => {
  const names = fullName.value.split(' ');
  return names.map(name => name[0]).join('');
});
```

## 可组合函数 (Composables)

可组合函数是 Composition API 的核心，是组织和复用有状态逻辑的主要方式。

### 鼠标追踪器示例

```typescript
// composables/useMouse.ts
import { ref, onMounted, onUnmounted } from 'vue';

/**
 * 追踪鼠标位置的可组合函数
 */
export function useMouse() {
  const x = ref(0);
  const y = ref(0);

  function update(event: MouseEvent) {
    x.value = event.pageX;
    y.value = event.pageY;
  }

  onMounted(() => window.addEventListener('mousemove', update));
  onUnmounted(() => window.removeEventListener('mousemove', update));

  return { x, y };
}
```

在组件中使用：

```html
<script setup lang="ts">
import { useMouse } from './composables/useMouse';

const { x, y } = useMouse();
</script>

<template>
  Mouse position is at: {{ x }}, {{ y }}
</template>
```

### 最佳实践

1.  **命名规范**：以 `use` 开头，如 `useMouse`、`useFetch`。
2.  **返回响应式状态**：始终返回一个包含 `ref` 或 `reactive` 对象的普通对象，以便在组件中解构。
3.  **参数可以是 `ref`**：可组合函数可以接受 `ref` 作为参数，并在内部进行解包。
4.  **管理副作用**：在 `onMounted` 中启动副作用，在 `onUnmounted` 中清理，确保不会发生内存泄漏。

## `<script setup>` 语法糖

`<script setup>` 是 Vue 3.2+ 推荐的语法，它极大地简化了 Composition API 的使用。

### 优点

- **更少的样板代码**：无需 `setup()` 函数和 `return` 语句。
- **声明式**：变量、函数和导入可以直接在模板中使用。
- **更好的性能**：编译时优化，代码执行更快。
- **更好的类型推断**：对 TypeScript 支持更友好。

```html
<script setup lang="ts">
import { ref, onMounted } from 'vue';

// 响应式状态
const count = ref(0);

// 方法
function increment() {
  count.value++;
}

// 生命周期钩子
onMounted(() => {
  console.log('Component is mounted!');
});
</script>

<template>
  <button @click="increment">
    Count is: {{ count }}
  </button>
</template>
```

## Provide / Inject

`provide` 和 `inject` 是处理跨多层级组件通信的强大工具。

### 创建类型安全的 Provide/Inject

使用 `InjectionKey` 来确保类型安全。

```typescript
// keys.ts
import { inject, provide } from 'vue';
import type { InjectionKey } from 'vue';

// 创建一个 InjectionKey
export const themeKey = Symbol() as InjectionKey<string>;

// 在父组件中使用 provide
export function useTheme() {
  provide(themeKey, 'dark');
}

// 在子组件中使用 inject
export function useInjectedTheme() {
  const theme = inject(themeKey);
  if (!theme) {
    throw new Error('Theme not provided');
  }
  return theme;
}
```

## 总结

Vue 3 Composition API 提供了一套强大而灵活的工具来构建可扩展和可维护的应用程序。

### 关键实践

- ✅ **拥抱 `<script setup>`**：使用它来简化组件代码。
- ✅ **封装逻辑到 Composables**：将可复用的有状态逻辑提取到 `use` 函数中。
- ✅ **正确选择 `watch` 和 `watchEffect`**：根据需求选择最合适的侦听器。
- ✅ **利用 `computed` 派生状态**：保持数据流的清晰和声明性。
- ✅ **使用 `Provide/Inject` 进行依赖注入**：实现跨组件通信，并保证类型安全。

通过遵循这些最佳实践，你可以充分利用 Composition API 的优势，构建出高质量的 Vue 3 应用。
