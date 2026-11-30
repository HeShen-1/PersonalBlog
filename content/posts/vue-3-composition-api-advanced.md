---
title: "Vue 3 Composition API 进阶技巧与最佳实践"
date: 2025-07-02
description: "Composition API 是 Vue 3 的核心特性之一，本文分享在实际项目中使用 Composition API 的进阶技巧和最佳实践经验。"
tags: ["Vue.js","Composition API","前端框架","JavaScript"]
category: "前端技术"
type: note
draft: false
cover: "/image/covers/vue-3-composition-api-advanced.svg"
---
## 引言

Vue 3 的 Composition API（组合式 API）彻底改变了我们组织和复用代码的方式。它解决了 Vue 2 Options API 在大型项目中遇到的逻辑分散和难以维护的问题。Vue 3.4（2023年12月）和 Vue 3.5"**Tengen Toppa Gurren Lagann**"（2024年9月）带来了大量重要更新。本文将分享一些在实际项目中应用 Composition API 的进阶技巧和最佳实践，帮助你编写更清晰、更高效的 Vue 3 应用。

## Vue 3.5 重大更新 "Tengen Toppa Gurren Lagann" (2024年9月)

### 1. 响应式系统重大重构

Vue 3.5 对响应式系统进行了全面重写，带来了显著的性能提升：

```typescript
// 性能提升数据：
// - 内存使用减少 56%
// - 大型深度响应式数组操作速度提升 10 倍
// - 解决了 SSR 期间的 stale computed values 问题

// 无破坏性变更，可以直接升级
import { ref, reactive, computed } from 'vue';

// 大型数组操作现在更快
const largeArray = ref([...Array(10000).keys()]);
largeArray.value.push(99999); // 10x 更快!
```

### 2. Reactive Props Destructure (响应式 props 解构)

现在默认启用，可以直接解构 props 并保持响应式：

```vue
<script setup lang="ts">
// ❌ 旧方式
const props = withDefaults(
  defineProps<{
    title: string
    count?: number
    items?: string[]
  }>(),
  { count: 0, items: () => [] }
)

// ✅ 新方式 - 直接解构，自动保持响应式
const { 
  title, 
  count = 0, 
  items = [] 
} = defineProps<{
  title: string
  count?: number
  items?: string[]
}>()

// 注意：解构后的 props 需要用 getter 函数来 watch
watch(() => count, (newVal) => {
  console.log('count changed:', newVal)
})
// ❌ watch(count, ...) 会编译错误
</script>
```

### 3. SSR 重大改进

#### Lazy Hydration (延迟水合)

```typescript
import { defineAsyncComponent, hydrateOnVisible } from 'vue'

// 组件仅在进入视口时进行水合
const AsyncComp = defineAsyncComponent({
  loader: () => import('./HeavyComponent.vue'),
  hydrate: hydrateOnVisible({ rootMargin: '100px' })
})

// 延迟到交互时水合
const InteractiveComp = defineAsyncComponent({
  loader: () => import('./Interactive.vue'),
  hydrate: hydrateOnInteraction()
})

// 延迟到空闲时水合
const IdleComp = defineAsyncComponent({
  loader: () => import('./Idle.vue'),
  hydrate: hydrateOnIdle(1000) // 1秒空闲后
})
```

#### useId() - SSR 安全唯一 ID

```vue
<script setup>
import { useId } from 'vue'

// 生成唯一且稳定的 ID
const emailId = useId()
const passwordId = useId()

// 同一个组件在服务端和客户端生成相同的 ID
</script>

<template>
  <form>
    <label :for="emailId">Email:</label>
    <input :id="emailId" type="email" />
    
    <label :for="passwordId">Password:</label>
    <input :id="passwordId" type="password" />
  </form>
</template>
```

#### data-allow-mismatch 属性

允许在 hydration 时忽略某些预期的差异：

```vue
<!-- 忽略文本内容差异 -->
<span data-allow-mismatch>{{ data.toLocaleString() }}</span>

<!-- 忽略文本和属性差异 -->
<span data-allow-mismatch="text,attribute">{{ content }}</span>

<!-- 忽略特定类型 -->
<span data-allow-mismatch="class,style">{{ content }}</span>
```

### 4. useTemplateRef() - 类型安全的模板引用

```vue
<script setup lang="ts">
import { useTemplateRef } from 'vue'

// 动态 ref 绑定，类型安全
const inputRef = useTemplateRef<HTMLInputElement>('input')
const buttonRefs = useTemplateRef<HTMLButtonElement[]>('buttons')

function focusInput() {
  inputRef.value?.focus() // 自动包含 undefined 检查
}

function clickAllButtons() {
  buttonRefs.value?.forEach(btn => btn.click())
}
</script>

<template>
  <input ref="input" type="text" />
  <button ref="buttons" v-for="i in 3" :key="i">Button {{ i }}</button>
</template>
```

### 5. onWatcherCleanup() - Watcher 清理

```typescript
import { ref, watch, onWatcherCleanup } from 'vue'

const userId = ref('123')

watch(userId, (newId) => {
  // 创建资源
  const controller = new AbortController()
  
  // 发起请求
  fetch(`/api/users/${newId}`, { signal: controller.signal })
    .then(res => res.json())
    .then(data => console.log(data))
  
  // 注册清理函数 - watcher 重新运行或停止时自动调用
  onWatcherCleanup(() => {
    controller.abort()
  })
})
```

### 6. Custom Elements 改进

```typescript
import { useHost, useShadowRoot, defineCustomElement } from 'vue'

// 获取宿主元素
function useMyElement() {
  const host = useHost() // 当前 custom element
  const shadow = useShadowRoot() // Shadow DOM root
}

// 配置 custom element
const MyElement = defineCustomElement({
  // 组件定义
  props: ['value'],
  emits: ['update'],
  // 不使用 Shadow DOM，直接挂载到 light DOM
  configureApp: { isCustomElement: true },
  // CSP nonce 支持
  nonce: 'abc123'
})

// 注册
customElements.define('my-element', MyElement)
```

### 7. Deferred Teleport

```vue
<!-- defer 属性确保目标元素存在后再挂载 -->
<Teleport defer target="#modal-container">
  <div class="modal">
    <h2>Modal Content</h2>
  </div>
</Teleport>

<!-- 目标容器在下方定义 -->
<div id="modal-container"></div>
```

## Vue 3.4 "Slam Dunk" (2023年12月) 重要更新

### defineModel 稳定化

```vue
<script setup>
// 双向绑定简写
const modelValue = defineModel<string>()
const count = defineModel<number>('count', { default: 0 })
</script>

<template>
  <input v-model="modelValue" />
  <button @click="count++">{{ count }}</button>
</template>
```

### v-bind 简写

```vue
<!-- 完整写法 -->
<div v-bind:id="id" v-bind:class="class" v-bind:style="style"></div>

<!-- 简写（3.4+） -->
<div :id :class :style></div>
```

### 性能提升

- **模板解析器速度提升 2 倍**
- 响应式系统触发更高效
- Computed values 不会因依赖的 computed 未变化而重新计算

## Vue 生态系统其他更新

### Pinia 3.x (2025年)

Pinia 3.0 是一个"无聊的主要版本"，主要是清理和技术债务：

```typescript
// 主要变更
// 1. 放弃 Vue 2 支持，只支持 Vue 3
// 2. 需要 TypeScript 5+
// 3. 移除废弃的 API

// ❌ 移除的写法
const useStore = defineStore({
  id: 'myStore', // 不再支持
  // ...
})

// ✅ 新写法
const useStore = defineStore('myStore', () => {
  // composition API 写法
  const count = ref(0)
  return { count }
})
```

### Vue Router 4.x

保持稳定更新，最新版本 v4.6.4（2025年12月）：

```typescript
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // 新特性：带斜杠的路由
    { path: '/about/', component: About, trailingSlash: true }
  ]
})
```

### Nuxt 3.17/3.18 和 Nuxt 4.0 (2025年)

#### Nuxt 3.18 新特性

```vue
<script setup>
// 共享数据获取 - 自动去重
const { data: users } = useAsyncData('users', fetchUsers)

// 响应式 keys - 依赖自动追踪
const userId = ref('123')
const { data: user } = useAsyncData(
  computed(() => `user-${userId.value}`),
  () => fetchUser(userId.value)
)
</script>

<template>
  <!-- SSR 安全的时间显示 -->
  <NuxtTime :datetime="Date.now()" locale="zh-CN" />
  
  <!-- 无障碍路由公告 -->
  <NuxtRouteAnnouncer />
  
  <!-- 延迟水合组件 -->
  <LazyHydrationMyComponent :hydrate-on-visible="{ rootMargin: '100px' }" />
</template>
```

#### Nuxt 4.0 (2025年7月)

```bash
# 新 CLI - 比 nuxi init 小 6 倍
npm create nuxt@latest

# 新项目结构
nuxt-app/
├── app/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── pages/
│   └── router.options.ts
├── nuxt.config.ts
└── package.json
```

### Vue 3.6 Beta - Vapor Mode 预览

Vapor Mode 是 Vue 的无 Virtual DOM 模式：

```vue
<!-- .vapor.vue 文件扩展名 -->
<script setup lang="ts">
// 直接 DOM 操作，无 VDOM
const count = ref(0)
</script>

<template>
  <!-- 编译为直接 DOM 操作 -->
  <button @click="count++">{{ count }}</button>
</template>

<style scoped>
/* 保持 scoped 样式 */
button {
  padding: 8px 16px;
}
</style>
```

**优势：**
- bundle 大小减少 60%
- 渲染更简单快速
- 可以逐步采用

**当前状态（2025年底）：**
- Vue 3.6 处于 Beta 阶段
- 功能与稳定版 VDOM 模式对等（除 Suspense）
- 需要测试 SSR 水合兼容性
- 有限指令支持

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

Vue 3.3/3.4/3.5 的 Composition API 提供了一套强大而灵活的工具来构建可扩展和可维护的应用程序。

### Vue 3.5 关键改进

- ✅ **响应式系统重构**：内存减少56%，大型数组操作10倍速
- ✅ **Reactive Props Destructure**：更简洁的 props 处理
- ✅ **useId()**：SSR 安全唯一 ID
- ✅ **Lazy Hydration**：性能优化利器
- ✅ **useTemplateRef()**：类型安全的模板引用
- ✅ **onWatcherCleanup()**：更好的资源清理

### Vue 3.6 展望

- **Vapor Mode** 即将稳定，减少60% bundle大小
- 关注 Vue 3.6 正式版发布

### 关键实践

- ✅ **拥抱 `<script setup>`**：使用它来简化组件代码。
- ✅ **封装逻辑到 Composables**：将可复用的有状态逻辑提取到 `use` 函数中。
- ✅ **正确选择 `watch` 和 `watchEffect`**：根据需求选择最合适的侦听器。
- ✅ **利用 `computed` 派生状态**：保持数据流的清晰和声明性。
- ✅ **使用 `Provide/Inject` 进行依赖注入**：实现跨组件通信，并保证类型安全。
- ✅ **采用 Lazy Hydration**：提升首屏性能。
- ✅ **为 SSR 使用 `useId()`**：确保无障碍和SEO。

通过遵循这些最佳实践，你可以充分利用 Composition API 的优势，构建出高质量的 Vue 3 应用。

## 参考资源

- [Vue 3.5 官方发布](https://blog.vuejs.org/posts/vue-3-5)
- [Vue 3.4 发布](https://blog.vuejs.org/posts/vue-3-4)
- [Vue 3.5 官方文档](https://vuejs.org/)
- [Vue 3 Composition API](https://vuejs.org/guide/reusability/composables.html)
- [Pinia 3.x 文档](https://pinia.vuejs.org/)
- [Nuxt 3 文档](https://nuxt.com/)
- [Vue Router 4.x](https://router.vuejs.org/)
- [Vapor Mode 讨论](https://github.com/vuejs/core/discussions/categories/vapor-mode)
