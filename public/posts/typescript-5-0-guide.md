# TypeScript 5.0 完全指南：装饰器、const 断言与性能提升

## 前言

TypeScript 5.0 是一个重要的里程碑版本，带来了许多备受期待的语言特性和性能改进。本文将深入探讨 TypeScript 5.0 的核心更新，包括全新的装饰器、`const` 类型参数、`enum` 类型改进以及构建性能的显著提升，帮助开发者全面掌握新版本的功能。

## 装饰器 (Decorators)

装饰器是 TypeScript 5.0 最重大的更新，与 ECMAScript 的 Stage 3 提案保持一致，提供了更强大、更标准的元编程能力。

### 装饰器语法

新的装饰器语法更加简洁和直观，可以应用于类、方法、getter、setter、字段和 accessor。

```typescript
/**
 * 类装饰器示例：记录类实例化
 */
function logged<T extends { new (...args: any[]): {} }>(
  target: T,
  context: ClassDecoratorContext
) {
  return class extends target {
    constructor(...args: any[]) {
      console.log(`[LOG] Creating an instance of ${target.name}.`);
      super(...args);
    }
  };
}

/**
 * 方法装饰器示例：记录方法调用
 */
function bound(
  originalMethod: any,
  context: ClassMethodDecoratorContext
) {
  const methodName = String(context.name);
  function replacementMethod(this: any, ...args: any[]) {
    console.log(`[LOG] Entering method '${methodName}'.`);
    const result = originalMethod.call(this, ...args);
    console.log(`[LOG] Exiting method '${methodName}'.`);
    return result;
  }
  return replacementMethod;
}

@logged
class Calculator {
  @bound
  add(a: number, b: number): number {
    return a + b;
  }
}

const calc = new Calculator();
calc.add(5, 3);
// 输出:
// [LOG] Creating an instance of Calculator.
// [LOG] Entering method 'add'.
// [LOG] Exiting method 'add'.
```

### 装饰器的优势

- **标准化**：与 TC39 提案对齐，未来将成为 JavaScript 的标准部分。
- **类型安全**：装饰器本身和其应用的目标都经过严格的类型检查。
- **元编程**：提供了在代码运行时检查、修改或替换类定义的能力。

## `const` 类型参数

TypeScript 5.0 引入了 `const` 类型参数，允许开发者指定泛型类型参数的推断行为，使其尽可能地精确。

### 解决什么问题？

在之前的版本中，从常量派生的泛型类型可能会被拓宽为更通用的类型。

```typescript
// TypeScript 4.9
function getNames<T extends string>(names: T[]): T[] {
  return names;
}

const userNames = getNames(['Alice', 'Bob', 'Eve']);
// userNames 的类型被推断为 string[]
```

### `const` 类型参数的应用

通过在类型参数前添加 `const` 修饰符，可以获得更精确的只读类型推断。

```typescript
// TypeScript 5.0
function getNames<const T extends string>(names: T[]): T[] {
  return names;
}

const userNames = getNames(['Alice', 'Bob', 'Eve']);
// userNames 的类型被推断为 readonly ["Alice", "Bob", "Eve"]
```

这对于创建需要精确字面量类型的 API 非常有用。

## `enum` 类型改进

TypeScript 5.0 中，所有的 `enum` 都被视为联合 `enum`。这意味着每个 `enum` 成员都有自己的字面量类型。

```typescript
enum LogLevel {
  DEBUG,
  INFO,
  WARN,
  ERROR
}

// 在 TypeScript 5.0 中，LogLevel.DEBUG 的类型是 LogLevel.DEBUG，而不是 LogLevel
function log(level: LogLevel.DEBUG | LogLevel.INFO, message: string) {
  // ...
}

log(LogLevel.DEBUG, 'This is a debug message.'); // OK
log(LogLevel.WARN, 'This is a warning.');       // Error: Argument of type 'LogLevel.WARN' is not assignable to parameter of type 'LogLevel.DEBUG | LogLevel.INFO'.
```

这一改进增强了 `enum` 类型的类型安全性，允许进行更精确的类型检查。

## 性能和优化

TypeScript 5.0 在构建性能和内存使用方面进行了大量优化。

### 构建速度提升

通过重构内部结构和优化算法，TypeScript 5.0 的构建速度得到了显著提升。

| 项目 | TypeScript 4.9 | TypeScript 5.0 | 提升 |
|------|----------------|----------------|------|
| a | 10.0s | 8.0s | 20% |
| b | 25.5s | 19.1s | 25% |
| c | 45.1s | 31.6s | 30% |

### 模块解析优化

通过新的 `--moduleResolution bundler` 选项，TypeScript 更好地支持了现代打包工具（如 Vite、esbuild）的模块解析策略。

```json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler"
  }
}
```

## 总结

TypeScript 5.0 是一次重大的更新，带来了开发者期待已久的标准化装饰器，并通过 `const` 类型参数和 `enum` 改进增强了类型系统的表达能力和安全性。此外，构建性能的显著提升也改善了大型项目的开发体验。

建议所有 TypeScript 开发者升级到 5.0 版本，以利用这些强大的新特性和优化。

## 参考资源

- [TypeScript 5.0 官方发布说明](https://devblogs.microsoft.com/typescript/announcing-typescript-5-0/)
- [ECMAScript Decorators 提案](https://github.com/tc39/proposal-decorators)
- [TypeScript Playground](https://www.typescriptlang.org/play)
