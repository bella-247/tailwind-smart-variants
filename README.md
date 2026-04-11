# tailwind-smart-variants

[![npm version](https://img.shields.io/npm/v/tailwind-smart-variants?style=for-the-badge)](https://www.npmjs.com/package/tailwind-smart-variants)
[![bundle size](https://img.shields.io/bundlephobia/minzip/tailwind-smart-variants?style=for-the-badge)](https://bundlephobia.com/package/tailwind-smart-variants)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![tests](https://img.shields.io/badge/tests-passing-brightgreen?style=for-the-badge)](https://github.com/<your-org>/tailwind-smart-variants/actions)
[![license](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](./LICENSE)

A utility that turns unreadable Tailwind conditional string soup into clean, left-to-right readable tuples.

`tailwind-smart-variants` gives you one natural function signature:

- Base classes first
- Any number of condition tuples
- Optional variant objects (pseudo-classes, breakpoints, theme modes)

No naming gymnastics. No giant variant schema. No framework lock-in.

## Table of Contents

- [Why](#why)
- [Why Another Library](#why-another-library)
- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Usage Examples](#usage-examples)
- [API](#api)
- [How It Works](#how-it-works)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Migration from v1](#migration-from-v1)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Why

Tailwind is excellent for speed, but conditional logic often destroys readability.

If you need more performance in a hot path, prefer framework-level caching or memoization at the call site rather than adding cache logic to `tw()` itself.

Common pattern in real projects:

```tsx
<div
    className={`px-4 py-2 rounded font-medium ${
        isActive ? "bg-green-500 text-white" : "bg-gray-200 text-gray-700"
    } ${
        isLoading ? "opacity-50 cursor-wait" : ""
    } hover:bg-blue-500 focus:ring-2 sm:text-sm dark:text-white`}
/>
```

That works, but it is hard to scan, hard to debug, and unpleasant to maintain.

With `tailwind-smart-variants`:

```tsx
<div
    className={tw(
        "px-4 py-2 rounded font-medium",
        [isActive, "bg-green-500 text-white", "bg-gray-200 text-gray-700"],
        [isLoading, "opacity-50 cursor-wait"],
        {
            hover: "bg-blue-500",
            focus: "ring-2",
            sm: "text-sm",
            dark: "text-white",
        },
    )}
/>
```

## Why Another Library?

`clsx` and `class-variance-authority` are great tools, but they solve different problems.

| Tool                       | Best At                                                 | Tradeoff for Conditional Tailwind Readability                           |
| -------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- |
| `clsx`                     | Class concatenation with object/array syntax            | Still tends to become nested or fragmented when logic grows             |
| `class-variance-authority` | Reusable design-system style variant APIs               | Excellent for design systems, often verbose for one-off component logic |
| `tailwind-smart-variants`  | Left-to-right conditional tuples + lightweight variants | Focused on readable conditional flow, not schema-heavy abstraction      |

Use this library when your main pain is conditional readability in day-to-day UI code.

## Features

- Base-first signature: `tw('base classes', ...)`
- Condition tuples: `[condition, trueClasses, falseClasses?]`
- Unlimited conditions: pass as many tuples as needed
- Variant objects for pseudo-classes: `hover`, `focus`, `active`, `disabled`, `visited`, etc.
- Responsive breakpoints: `sm`, `md`, `lg`, `xl`, `2xl`
- Nested variant object support for compound cases
- Built-in `dark` and `light` variants
- Conflict resolution with `tailwind-merge`
- Optional debug mode with condition-level trace output
- Full TypeScript support with strong inference
- Works in React, Vue, Svelte, or plain JavaScript/TypeScript apps

## Installation

```bash
npm install tailwind-smart-variants
# or
yarn add tailwind-smart-variants
# or
pnpm add tailwind-smart-variants
```

No configuration required. It works immediately in any Tailwind CSS project.

## Quick Start

```tsx
import { tw } from "tailwind-smart-variants";

const className = tw(
    "px-4 py-2 rounded",
    [isActive, "bg-green-500 text-white", "bg-gray-200 text-gray-700"],
    { hover: "bg-blue-500", focus: "ring-2 ring-blue-400" },
);
```

## Usage Examples

### Base classes only

```tsx
import { tw } from "tailwind-smart-variants";

<button className={tw("px-4 py-2 rounded bg-blue-500 text-white")}>
    Click
</button>;
```

### Single condition

```tsx
tw("px-4 py-2 rounded", [isActive, "bg-green-500 text-white", "bg-gray-200"]);
```

### Multiple conditions

```tsx
tw(
    "px-4 py-2 rounded",
    [isActive, "bg-green-500 text-white", "bg-gray-200"],
    [isLoading, "opacity-50 cursor-wait"],
);
```

### Pseudo-classes + responsive + dark mode

```tsx
tw("text-sm", [isMobile, "p-2", "p-4"], {
    hover: "bg-blue-500",
    focus: "ring-2 ring-blue-400",
    sm: "text-base",
    md: { hover: "bg-blue-600" },
    dark: "text-white",
});
```

### Debug mode

```tsx
import { tw, enableDebug } from "tailwind-smart-variants";

if (process.env.NODE_ENV === "development") {
    enableDebug();
}

tw("px-4 py-2", [isActive, "bg-green-500", "bg-gray-200"]);
// Console output:
// 🎨 tw: "px-4 py-2 bg-green-500"
//    ├─ base: "px-4 py-2"
//    ├─ condition 1: "bg-green-500" (true)
```

## API

```ts
function tw(
    base: string,
    ...args: Array<
        | [condition: boolean, trueClasses: string, falseClasses?: string]
        | Record<string, string | TwVariants>
    >
): string;
```

### Parameters

- `base`: required classes that always apply
- Condition tuple: `[condition, trueClasses, falseClasses?]`
- Variant object keys:
    - Pseudo-classes: `hover`, `focus`, `active`, `disabled`, `visited`
    - Breakpoints: `sm`, `md`, `lg`, `xl`, `2xl`
    - Theme: `dark`, `light`
- Variant values can be strings or nested objects (`TwVariants`) for compound behavior

### Return

- A deduplicated Tailwind class string after conflict resolution

## How It Works

The library exports a single function, `tw()`, with a flexible but predictable flow:

1. Process base classes first.
2. Evaluate each condition tuple.
3. For tuple `[condition, a, b]`, add `a` when true, else add `b` if present.
4. Process variant objects recursively and prefix classes (`hover:`, `sm:`, `dark:`, etc.).
5. Send all collected classes through `tailwind-merge`.
6. Return a clean, conflict-free class string.

## Project Structure

```text
tailwind-smart-variants/
├── src/
│   ├── index.ts           # Main tw function export
│   ├── types.ts           # TypeScript type definitions
│   ├── debug.ts           # Debug mode implementation
│   └── utils.ts           # Internal helpers (prefixing, merging)
├── test/
│   ├── tw.test.ts         # Unit tests
│   └── debug.test.ts      # Debug mode tests
├── dist/                  # Built output (ESM, CJS, types)
├── package.json
├── tsconfig.json
└── README.md
```

## Tech Stack

| Area                 | Choice                  |
| -------------------- | ----------------------- |
| Runtime              | JavaScript / TypeScript |
| Core dependency      | `tailwind-merge`        |
| Testing              | Vitest or Jest          |
| Build output         | ESM + CJS               |
| Bundling             | tsup or rollup          |
| Framework dependency | None                    |

## Migration from v1

This project is currently shipping the first stable form of this API, so there is no legacy v1-to-v2 migration path yet.

If you are migrating from ad hoc template-literal ternaries, move incrementally:

1. Keep your existing base classes as the first `tw()` argument.
2. Convert each ternary into one tuple.
3. Move pseudo/responsive/theme classes into a variant object.
4. Validate output in UI snapshots or component tests.

## Roadmap

- Debug mode with visual class conflict highlighting
- VS Code extension for hover previews and autocomplete
- Compile-time macro for zero runtime overhead in production
- Custom breakpoint support for extended Tailwind configs
- Plugin system for framework-specific optimizations

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a branch: `git checkout -b feature/amazing-feature`.
3. Install dependencies: `npm install`.
4. Run tests: `npm test`.
5. Make your changes.
6. Run tests again and ensure they pass.
7. Commit clearly: `git commit -m 'Add amazing feature'`.
8. Push your branch: `git push origin feature/amazing-feature`.
9. Open a Pull Request.

Please include tests for new behavior and update docs when relevant.

## License

MIT © Abel Mekonnen
