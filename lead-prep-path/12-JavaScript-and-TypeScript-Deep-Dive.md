## Contents

1. [JavaScript & TypeScript Deep Dive Glossary](#javascript--typescript-deep-dive-glossary)
2. [Execution Context, Scope Chain, Hoisting & Temporal Dead Zone (TDZ)](#execution-context-scope-chain-hoisting--temporal-dead-zone-tdz)
3. [Closures, Lexical Environment & Memory Leak Prevention](#closures-lexical-environment--memory-leak-prevention)
4. [JavaScript Event Loop (Call Stack, Microtasks, Macrotasks & Rendering)](#javascript-event-loop-call-stack-microtasks-macrotasks--rendering)
5. [Promises, `async/await` & Concurrency Combinators (`all`, `allSettled`, `race`, `any`)](#promises-asyncawait--concurrency-combinators-all-allsettled-race-any)
6. [`this` Binding, Prototypal Inheritance & ES6 Classes Under the Hood](#this-binding-prototypal-inheritance--es6-classes-under-the-hood)
7. [Data Structures (`Map`, `Set`, `WeakMap`, `WeakSet`) & Immutability (`structuredClone`)](#data-structures-map-set-weakmap-weakset--immutability-structuredclone)
8. [TypeScript Core Types (`unknown` vs. `any` vs. `never`), Discriminated Unions & Narrowing](#typescript-core-types-unknown-vs-any-vs-never-discriminated-unions--narrowing)
9. [TypeScript Generics, Utility Types, Mapped Types & `satisfies`](#typescript-generics-utility-types-mapped-types--satisfies)
10. [TypeScript Compile-Time vs. Runtime Boundary (Strict `tsconfig` & Runtime Validation)](#typescript-compile-time-vs-runtime-boundary-strict-tsconfig--runtime-validation)

---

### JavaScript & TypeScript Deep Dive Glossary

- **Lexical Scope**: Variable accessibility is determined by where code is written in the source file, not where a function is invoked.
- **Closure**: A function bundled with a live reference to its outer lexical environment, retaining access to outer variables after the outer function returns.
- **TDZ (Temporal Dead Zone)**: The period between entering a block scope and executing a `let`/`const` declaration, during which accessing the variable throws a `ReferenceError`.
- **Microtask Queue**: High-priority async queue (`Promise.then`, `queueMicrotask`, `MutationObserver`) drained completely after each synchronous Call Stack turn before rendering or the next Macrotask.
- **Macrotask (Task) Queue**: Lower-priority queue (`setTimeout`, `setInterval`, DOM/network I/O events) processed one task per Event Loop tick.
- **Prototype Chain**: JavaScript's delegation mechanism where missing property lookups traverse `[[Prototype]]` links up to `Object.prototype` and `null`.
- **Type Erasure**: TypeScript types exist only at compile time and are completely stripped from the emitted JavaScript runtime bundle.
- **Discriminated Union**: A union of object types sharing a common literal tag field (e.g., `status: 'loading' | 'success' | 'error'`) enabling exhaustive narrowing.
- **`satisfies` Operator**: Validates that a value conforms to a type without widening its inferred literal keys/values.

---

### Execution Context, Scope Chain, Hoisting & Temporal Dead Zone (TDZ)

**What is it?**
When JavaScript runs code, it creates an **Execution Context** in two phases: **Creation** (registers declarations in memory) and **Execution** (runs statements line by line). During creation, function declarations are hoisted with their body, `var` is function-scoped and hoisted initialized to `undefined`, whereas `let` and `const` are block-scoped and hoisted **uninitialized** inside the **Temporal Dead Zone (TDZ)** until their declaration line executes.

**Why do we use it?**
Understanding hoisting and block scoping eliminates classic `var` loop bugs, unintended global leaks, and subtle `undefined` errors. As a Lead, you enforce `const` by default, `let` only for reassignment, and ban `var` via ESLint (`no-var`).

**Interview answer**
"JavaScript executes code inside lexical execution contexts. Function declarations and `var` are hoisted—with `var` initialized to `undefined` and function-scoped—while `let` and `const` are block-scoped and stay in the Temporal Dead Zone until evaluated, throwing a `ReferenceError` if accessed early. On Lead projects I enforce `const` by default and forbid `var` through lint rules."

---

### Closures, Lexical Environment & Memory Leak Prevention

**What is it?**
A **Closure** is created whenever an inner function references variables from its enclosing lexical scope and outlives that outer function's execution. Closures power encapsulation (private state), function factories, debounce/throttle utilities, and React/Angular hooks and callbacks.

**Why do we use it?**
Closures are foundational to clean modular JS, but they are also a prime source of **memory leaks** when long-lived event listeners, `setInterval` timers, or RxJS subscriptions capture large DOM nodes or arrays in their lexical environment and are never cleaned up on component destroy.

**How it looks in practice**
```ts
function createRateLimiter(limit: number) {
  let count = 0; // Private state preserved by closure
  return () => {
    if (count >= limit) return false;
    count += 1;
    return true;
  };
}
```

**Interview answer**
"A closure lets an inner function keep access to its outer lexical scope even after the outer function has returned, enabling data privacy, factories, and memoization. From a Lead perspective, I watch closures carefully in long-lived listeners, timers, and subscriptions so they don't accidentally retain large objects or detached DOM trees and leak memory."

---

### JavaScript Event Loop (Call Stack, Microtasks, Macrotasks & Rendering)

**What is it?**
JavaScript executes on a **single main thread** via the **Call Stack**, while asynchronous I/O and timers are delegated to Browser Web APIs or Node's `libuv`. When the Call Stack clears, the **Event Loop** drains **the entire Microtask Queue** (`Promise.then`, `await` continuations, `queueMicrotask`) first, allows the browser to paint/render if a frame is due, and then dequeues **one Macrotask** (`setTimeout`, I/O callbacks) per tick.

**Why do we use it?**
Knowing exact queue priority explains async execution order bugs and prevents **microtask starvation**—where recursive `Promise.resolve().then(...)` loops block rendering and freeze the UI completely because microtasks never yield to the paint phase.

**How it looks in practice**
```ts
console.log('1: sync');
setTimeout(() => console.log('4: macrotask'), 0);
Promise.resolve().then(() => console.log('3: microtask'));
console.log('2: sync');
// Output: 1 -> 2 -> 3 -> 4
```

**Interview answer**
"The Event Loop coordinates JavaScript's single-threaded Call Stack with async queues. After every synchronous stack finishes, the engine drains the entire Microtask queue—Promises and `queueMicrotask`—before painting or picking up the next Macrotask like `setTimeout`. Knowing this prevents subtle ordering bugs and UI freezes caused by microtask starvation."

---

### Promises, `async/await` & Concurrency Combinators (`all`, `allSettled`, `race`, `any`)

**What is it?**
A **Promise** represents the eventual completion (`fulfilled`) or failure (`rejected`) of an async operation; `async/await` is syntactic sugar that pauses inside an `async` function without blocking the thread. Concurrency combinators control parallel execution:
- **`Promise.all`**: Resolves when all succeed; **fails fast** on the first rejection.
- **`Promise.allSettled`**: Waits for all and returns `{ status, value | reason }` for each—never short-circuits.
- **`Promise.race`**: Settles with the **first** promise to fulfill *or* reject (great for request timeouts).
- **`Promise.any`**: Resolves with the **first fulfilled** promise; rejects with `AggregateError` only if all fail.

**Why do we use it?**
Sequential `await` inside a `for` loop creates avoidable latency waterfalls. Choosing the right combinator (e.g., `Promise.allSettled` for independent dashboard widgets so one failing API doesn't blank the entire page) directly improves resilience and speed.

**Interview answer**
"I avoid sequential `await` waterfalls by parallelizing independent calls with the right combinator: `Promise.all` when all results are required, `Promise.allSettled` when partial degradation is preferred over failing the whole screen, `Promise.race` for timeouts, and `Promise.any` for redundant mirror requests."

---

### `this` Binding, Prototypal Inheritance & ES6 Classes Under the Hood

**What is it?**
In regular functions, **`this`** is determined dynamically at **call time** (implicit object call, explicit `call`/`apply`/`bind`, `new` constructor, or `undefined` in strict mode). **Arrow functions** have no own `this`—they lexically inherit `this` from the enclosing scope. **ES6 `class`** syntax is syntactic sugar over JavaScript's **Prototypal Inheritance**, where shared methods live once on `ClassName.prototype` instead of being duplicated on every instance.

**Why do we use it?**
Passing an unbound class method as a callback (e.g., `button.addEventListener('click', svc.save)`) loses `this` context and causes runtime crashes—solved cleanly with arrow class fields or explicit `.bind()`. Understanding prototypes also explains memory efficiency and why mutating `Object.prototype` is dangerous (prototype pollution).

**Interview answer**
"Regular functions bind `this` dynamically based on how they are called, whereas arrow functions capture `this` lexically from their surrounding scope. Under the hood, ES6 classes still use prototypal delegation—storing methods on the prototype chain for memory efficiency—and knowing `this` binding rules prevents lost-context bugs in callbacks and event handlers."

---

### Data Structures (`Map`, `Set`, `WeakMap`, `WeakSet`) & Immutability (`structuredClone`)

**What is it?**
- **`Map`**: Ordered key-value store allowing **any key type** (objects, functions), `O(1)` lookups, `.size`, and zero prototype-key collisions.
- **`Set`**: Collection of **unique** values with `O(1)` `.has()` membership checks.
- **`WeakMap` / `WeakSet`**: Hold **weak references** to object keys only—when the object is no longer referenced elsewhere, the Garbage Collector reclaims it automatically (ideal for metadata/caches tied to DOM nodes without leaking memory).
- **Shallow vs. Deep Copy**: Spread `{ ...obj }` copies only top-level references; **`structuredClone(obj)`** performs a native deep copy handling nested objects, Dates, Maps, Sets, and circular references (unlike `JSON.parse(JSON.stringify(...))`).

**Why do we use it?**
Replacing `array.includes()` inside loops with a `Set` drops complexity from `O(N^2)` to `O(N)`, `WeakMap` prevents cache memory leaks, and immutable state updates are required for predictable Angular `OnPush`/Signals and React rendering.

**Interview answer**
"I use `Set` for `O(1)` deduplication and membership checks, `Map` for dynamic dictionaries without prototype collisions, and `WeakMap` when associating metadata with objects so garbage collection isn't blocked. For immutability, shallow spread suffices for flat updates, while `structuredClone` safely deep-clones nested structures without `JSON.stringify`'s data-loss pitfalls."

---

### TypeScript Core Types (`unknown` vs. `any` vs. `never`), Discriminated Unions & Narrowing

**What is it?**
- **`any`**: Disables TypeScript type checking completely (contagious escape hatch—avoid).
- **`unknown`**: Type-safe counterpart to `any`—accepts any value, but forces **Type Narrowing** (`typeof`, `instanceof`, `in`, custom type guard `x is User`) before use.
- **`never`**: Represents impossible values (functions that always throw, or exhaustiveness checks in `switch` statements).
- **Discriminated Unions**: Union types tagged with a literal property (`kind` or `status`) that let TypeScript narrow branches automatically and catch missing cases at compile time.

**Why do we use it?**
Banning `any` and using `unknown` + Discriminated Unions eliminates entire classes of `Cannot read properties of undefined` bugs and guarantees that adding a new state (e.g., `'retrying'`) triggers compiler errors everywhere that state must be handled.

**How it looks in practice**
```ts
type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

function assertNever(x: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(x)}`);
}
```

**Interview answer**
"I treat `any` as a bug because it turns off the type checker; for untyped inputs I use `unknown` and narrow it with type guards. Pairing Discriminated Unions with a `never` exhaustiveness check ensures the compiler flags every unhandled branch whenever a domain state changes."

---

### TypeScript Generics, Utility Types, Mapped Types & `satisfies`

**What is it?**
**Generics (`<T extends Base>`)** let you write reusable, type-safe functions, classes, and API wrappers without losing specific type information. Built-in **Utility Types** (`Partial<T>`, `Required<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`, `Readonly<T>`, `ReturnType<F>`) derive new types cleanly from a single source of truth. **`satisfies`** verifies a literal object matches a contract while preserving its exact literal keys and value types.

**Why do we use it?**
Deriving DTOs and UI view models via `Pick`/`Omit`/`Partial` prevents type drift across frontend and backend, while `satisfies` catches typos in configuration maps without losing autocomplete on specific keys.

**Interview answer**
"Generics with constraints (`extends`, `keyof`) let teams build reusable, strongly typed services and API clients. Combined with utility types like `Pick`, `Omit`, and `Partial`—and `satisfies` for validated config objects—we keep one single source of truth for domain types so schema changes propagate cleanly across the codebase."

---

### TypeScript Compile-Time vs. Runtime Boundary (Strict `tsconfig` & Runtime Validation)

**What is it?**
Because TypeScript performs **Type Erasure**, interfaces and type annotations vanish completely after compilation into JavaScript. Any data crossing a **runtime trust boundary** (HTTP request bodies, JSON from third-party APIs, `localStorage`, URL params, `.env` variables) is still unverified `unknown` data at runtime and MUST be validated with a runtime schema library (**Zod**, **`class-validator`** in NestJS, Valibot). In `tsconfig.json`, Leads enable `"strict": true` (`strictNullChecks`, `noImplicitAny`) plus `noUncheckedIndexedAccess`.

**Why do we use it?**
A common senior mistake is trusting `res.json() as User`—TypeScript believes the assertion, but a missing backend field still crashes production at runtime. Pairing strict `tsconfig` with runtime validation at system boundaries gives true end-to-end safety.

**Interview answer**
"TypeScript types are erased at compile time—they never protect you from malformed runtime JSON. As a Lead, I enforce `strict: true` and `noUncheckedIndexedAccess` in `tsconfig.json`, ban unsafe `as` casts on external data, and validate all API inputs and external responses at runtime using Zod or NestJS `class-validator` DTOs."
