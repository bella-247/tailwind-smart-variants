# tailwind-smart-variants 🎨

> Write complex Tailwind classes like structured objects — not string soup.

[![npm version](https://img.shields.io/npm/v/tailwind-smart-variants)](https://www.npmjs.com/package/tailwind-smart-variants)
[![license](https://img.shields.io/npm/l/tailwind-smart-variants)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-blue)](https://www.typescriptlang.org/)

**tailwind-smart-variants** (`twSmart`) is a tiny, zero-config utility that replaces messy Tailwind class strings with clean, readable objects — supporting responsive breakpoints, pseudo-classes, dark/light mode, conditional logic, and automatic conflict resolution out of the box.

---

## Table of Contents

- [The Problem](#-the-problem)
- [Quick Start](#-quick-start)
- [Core Features](#-core-features)
  - [Conditional Classes](#1-conditional-classes)
  - [Responsive Breakpoints](#2-responsive-breakpoints)
  - [Pseudo-classes](#3-pseudo-classes)
  - [Dark / Light Mode](#4-dark--light-mode)
  - [Nested Responsive + Pseudo-classes](#5-nested-responsive--pseudo-classes)
  - [Conflict Resolution](#6-automatic-conflict-resolution)
- [API Reference](#-api-reference)
- [TypeScript Support](#-typescript-support)
- [vs. Alternatives](#-vs-alternatives)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## 😩 The Problem

Tailwind CSS is powerful, but as UI complexity grows, class strings become an unreadable mess of template literals and nested ternaries:

```tsx
// ❌ Hard to read, harder to maintain
<div
  className={`px-4 py-2 rounded font-medium
    ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}
    hover:bg-blue-500 focus:ring-2 focus:ring-blue-300
    sm:text-sm sm:hover:bg-blue-600
    dark:text-white dark:hover:bg-blue-700`}
>
  Button
</div>
```

**tailwind-smart-variants** solves this by letting you describe your styles as a structured object:

```tsx
// ✅ Clean, labeled, and easy to scan
import { twSmart } from 'tailwind-smart-variants';

<div
  className={twSmart({
    base: 'px-4 py-2 rounded font-medium',
    condition: isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700',
    hover: 'bg-blue-500',
    focus: 'ring-2 ring-blue-300',
    sm: { base: 'text-sm', hover: 'bg-blue-600' },
    dark: 'text-white',
  })}
>
  Button
</div>
```

---

## ⚡ Quick Start

### Install

```bash
npm install tailwind-smart-variants
# or
yarn add tailwind-smart-variants
```

### Minimal Example

```tsx
import { twSmart } from 'tailwind-smart-variants';

function Badge({ active }: { active: boolean }) {
  return (
    <span
      className={twSmart({
        base: 'px-3 py-1 rounded-full text-sm font-medium',
        condition: active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600',
        hover: 'opacity-80',
      })}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}
```

That's it — no configuration, no providers, no wrappers.

---

## 🔥 Core Features

### 1. Conditional Classes

Use the `condition` key to apply classes based on runtime values. No more inline ternaries polluting your JSX.

```tsx
twSmart({
  base: 'px-4 py-2 rounded',
  condition: isLoading ? 'opacity-50 cursor-wait' : 'opacity-100 cursor-pointer',
})
```

### 2. Responsive Breakpoints

Stop repeating breakpoint prefixes. Group all classes for a breakpoint together.

```tsx
// ❌ Before
'text-sm sm:text-base md:text-lg lg:text-xl'

// ✅ After
twSmart({
  base: 'text-sm',
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-xl',
})
```

Supports all standard Tailwind breakpoints: `sm` · `md` · `lg` · `xl` · `2xl`.

### 3. Pseudo-classes

Apply pseudo-class variants cleanly without string concatenation.

```tsx
twSmart({
  base: 'border border-gray-300 rounded px-4 py-2',
  hover: 'border-blue-500 bg-blue-50',
  focus: 'ring-2 ring-blue-400 outline-none',
  active: 'scale-95',
  disabled: 'opacity-50 cursor-not-allowed',
})
```

Supported: `hover` · `focus` · `active` · `disabled` · `visited` · `focus-visible`.

### 4. Dark / Light Mode

```tsx
twSmart({
  base: 'px-4 py-2 rounded',
  dark: 'bg-gray-900 text-white',
  light: 'bg-white text-gray-900',
})
// → "px-4 py-2 rounded dark:bg-gray-900 dark:text-white light:bg-white light:text-gray-900"
```

> **Note:** `dark:` is a built-in Tailwind CSS variant. `light:` requires a custom variant in your Tailwind config (e.g. via a plugin or the `addVariant` API).

### 5. Nested Responsive + Pseudo-classes

Nest pseudo-classes inside breakpoints — `twSmart` automatically composes the correct prefixes.

```tsx
twSmart({
  base: 'p-4 text-sm',
  md: {
    base: 'p-8 text-base',
    hover: 'bg-blue-500 text-white', // → md:hover:bg-blue-500 md:hover:text-white
    focus: 'ring-2',                  // → md:focus:ring-2
  },
  dark: {
    base: 'bg-gray-900',
    sm: { hover: 'bg-gray-700' },     // → dark:sm:hover:bg-gray-700
  },
})
```

This composes **any depth** of breakpoint → pseudo-class nesting automatically.

### 6. Automatic Conflict Resolution

`twSmart` passes all generated classes through [`tailwind-merge`](https://github.com/dcastil/tailwind-merge), so conflicting utilities (e.g. two `bg-*` classes) are resolved without any extra work.

```tsx
twSmart({
  base: 'px-4 px-2',   // conflict: two padding-x values
  condition: 'px-3',   // condition classes are appended last, so px-3 wins
})
// → "px-3"   (tailwind-merge resolves automatically)
```

---

## 📖 API Reference

### `twSmart(obj: TwSmartObject): string`

Accepts a single configuration object and returns a merged class string.

#### `TwSmartObject` Keys

| Key | Type | Description |
|---|---|---|
| `base` | `string` | Classes always applied (no prefix). At the root level added directly; inside a breakpoint block they are prefixed with that breakpoint. |
| `condition` | `string` | Classes applied as-is. Intended for conditional expressions: `condition: isActive ? 'bg-green-500' : 'bg-gray-300'`. |
| `hover` | `string \| TwSmartObject` | Prefixed with `hover:`. |
| `focus` | `string \| TwSmartObject` | Prefixed with `focus:`. |
| `active` | `string \| TwSmartObject` | Prefixed with `active:`. |
| `disabled` | `string \| TwSmartObject` | Prefixed with `disabled:`. |
| `visited` | `string \| TwSmartObject` | Prefixed with `visited:`. |
| `focus-visible` | `string \| TwSmartObject` | Prefixed with `focus-visible:`. |
| `sm` · `md` · `lg` · `xl` · `2xl` | `string \| TwSmartObject` | Prefixed with the corresponding breakpoint. A nested object composes further (e.g. `sm: { hover: '...' }` → `sm:hover:...`). |
| `dark` | `string \| TwSmartObject` | Prefixed with `dark:`. |
| `light` | `string \| TwSmartObject` | Prefixed with `light:`. |

#### Output

The function returns a **deduplicated, conflict-resolved** class string produced by `tailwind-merge`.

---

## 🟦 TypeScript Support

`twSmart` is written in TypeScript and ships with full type definitions. The `TwSmartObject` type is exported for use in your own helpers:

```ts
import { twSmart, TwSmartObject } from 'tailwind-smart-variants';

function buttonClasses(variant: TwSmartObject): string {
  return twSmart({ base: 'px-4 py-2 rounded', ...variant });
}
```

You get IntelliSense for all known keys (`base`, `hover`, `sm`, `dark`, …) while still allowing arbitrary string keys for custom variants.

---

## ⚖️ vs. Alternatives

| Feature | Raw strings | `clsx` / `cn` | CVA | **twSmart** |
|---|:---:|:---:|:---:|:---:|
| Readable object API | ❌ | ✅ | ✅ | ✅ |
| Inline condition support | ❌ | ✅ | ✅ | ✅ |
| Grouped breakpoint nesting | ❌ | ❌ | ❌ | ✅ |
| Pseudo-class grouping | ❌ | ❌ | ❌ | ✅ |
| Dark / light mode grouping | ❌ | ❌ | ❌ | ✅ |
| Automatic conflict resolution | ❌ | ❌ | ❌ | ✅ |
| Zero config / no setup | ✅ | ✅ | ❌ | ✅ |
| Variant schemas | ❌ | ❌ | ✅ | ❌ |

**When to use `twSmart`** — one-off complex components (hero sections, nav bars, modals) where you need deep responsive + conditional logic without the overhead of a full variant schema.

**When to use CVA** — Design System components where all variants are defined upfront and reused everywhere.

**When to use `clsx` / `cn`** — simple conditional toggling of a few classes; `twSmart` is overkill.

---

## 🗺 Roadmap

Tracked in [`todo.md`](./todo.md). Highlights:

- **Debug mode** — optional verbose output showing which key produced each class
- **Performance pass** — precompute static class maps, benchmark vs plain strings
- **Custom breakpoints** — pass a breakpoint map to support Tailwind config extensions
- **Tailwind IntelliSense** — generate types from Tailwind config for full autocomplete
- **SSR / JIT compatibility** — ensure all classes are statically analysable

---

## 🤝 Contributing

Contributions, bug reports, and feature requests are welcome!

1. Fork the repo and create a feature branch.
2. Install dependencies: `npm install`
3. Run tests: `npm test`
4. Build: `npm run build`
5. Open a pull request with a clear description of your change.

Please keep PRs focused and include tests for any new behaviour.

---

## 📜 License

MIT © [Abel Mekonnen](https://github.com/bella-247)
