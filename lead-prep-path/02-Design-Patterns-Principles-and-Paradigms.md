## Contents

1. [Patterns, Principles & Paradigms Glossary](#patterns-principles--paradigms-glossary)
2. [SOLID, KISS, DRY, Low Coupling & High Cohesion (With Real-Life Examples)](#solid-kiss-dry-low-coupling--high-cohesion-with-real-life-examples)
3. [GRASP Principles (All 9 Responsibility Assignment Principles)](#grasp-principles-all-9-responsibility-assignment-principles)
4. [Gang of Four (GoF) Design Patterns (Creational, Structural, Behavioral)](#gang-of-four-gof-design-patterns-creational-structural-behavioral)
5. [UI & Application Architecture Patterns (MVC, MV*, Flux, Redux)](#ui--application-architecture-patterns-mvc-mv-flux-redux)
6. [Software Anti-Patterns (All 14 Pitfalls)](#software-anti-patterns-all-14-pitfalls)
7. [Declarative vs. Imperative & Functional Programming (FP)](#declarative-vs-imperative--functional-programming-fp)
8. [Currying, Partial Application, Composition, Memoization & Monads](#currying-partial-application-composition-memoization--monads)
9. [OOP, Inversion of Control (IoC) & Dependency Injection (DI)](#oop-inversion-of-control-ioc--dependency-injection-di)
10. [Reactive Programming & The Actor Model](#reactive-programming--the-actor-model)

---

### Patterns, Principles & Paradigms Glossary

- **Patterns as Ad-Hoc Design Principles**: Applying design patterns pragmatically and flexibly as context-dependent guidelines rather than rigid copy-paste templates.
- **High Cohesion**: How closely related and focused the responsibilities inside a single module or class are.
- **Low Coupling**: Minimizing direct dependencies between modules so changing one does not ripple through others.
- **GRASP**: *General Responsibility Assignment Software Patterns*—9 OOP principles by Craig Larman for deciding which class owns which responsibility.
- **Pure Function**: A function that always returns the same output for the same inputs and causes zero side effects.
- **Side Effect**: Any observable state change or external interaction beyond returning a value (mutating globals/arguments, I/O, network, DB writes).
- **Referential Transparency**: An expression can be replaced directly by its evaluated value without changing program behavior.
- **Weak vs. Strong Immutability**: Weak (shallow) freezes only top-level properties (e.g., `Object.freeze`); Strong (deep) prevents mutation at every nested level.
- **IoC (Inversion of Control)**: Shifting object creation and lifecycle control from application code to an external framework/container.
- **Higher-Order Stream (HoS)**: A reactive stream whose emitted values are themselves streams (e.g., keystrokes emitting HTTP Observables).
- **Actor Model**: Concurrent isolated entities with private state that share zero memory and communicate exclusively via async message passing.

---

### SOLID, KISS, DRY, Low Coupling & High Cohesion (With Real-Life Examples)

**What is it?**
Core object-oriented and modular design principles that keep large codebases understandable, testable, and safe to change:
- **S — Single Responsibility Principle (SRP)**: A class/module should have one reason to change. *Real-life example*: A logging framework split into `Logger` (writes to destination), `LogFormatter` (formats text), and `LogConfigurator` (loads settings).
- **O — Open/Closed Principle (OCP)**: Open for extension, closed for modification. *Real-life example*: A `PaymentProcessor` interface implemented by `CreditCardProcessor` and `PayPalProcessor`—adding `CryptoProcessor` requires zero edits to existing payment classes.
- **L — Liskov Substitution Principle (LSP)**: Subtypes must be safely substitutable for their base types without breaking expectations. *Real-life example*: `Circle` and `Rectangle` validly implement `Shape.calculateArea()`, whereas `Penguin` inheriting a flying `Bird.fly()` violates LSP.
- **I — Interface Segregation Principle (ISP)**: Don't force clients to depend on methods they don't use. *Real-life example*: Split fat UI interfaces into focused contracts (`Renderable`, `Clickable`, `Checkable`).
- **D — Dependency Inversion Principle (DIP)**: High-level business modules and low-level details must both depend on abstractions. *Real-life example*: `OrderService` depends on `IDataAccess`, not concrete `SQLDataAccess` or `NoSQLDataAccess`.
- **KISS (Keep It Simple, Stupid)**: Prefer the simplest solution that satisfies requirements—avoid speculative over-engineering.
- **DRY (Don't Repeat Yourself)**: Every piece of business knowledge should have one authoritative representation.

**Why do we use it?**
Together, these principles maximize **High Cohesion** and **Low Coupling**, preventing cascading bugs when requirements change and enabling fast unit testing with mocks.

**Interview answer**
"SOLID, KISS, and DRY are practical tools for managing change and maintaining high cohesion with low coupling. For instance, we apply SRP by separating formatting from transport in a logging service, OCP by adding new payment processors behind a shared interface without editing existing code, and DIP by having business services depend on repository abstractions rather than concrete database drivers—while using KISS to avoid premature abstraction."

---

### GRASP Principles (All 9 Responsibility Assignment Principles)

**What is it?**
Craig Larman's **9 GRASP Principles** answer the core OOD question: *"Which class should own this method or responsibility?"*

| # | GRASP Principle | Core Rule | Practical Example |
| :---: | :--- | :--- | :--- |
| **1** | **Creator** | Assign object creation to the class that contains, aggregates, or closely uses it. | `Library` creates `Book` instances. |
| **2** | **Information Expert** | Assign a task to the class that already holds the data required to perform it. | `Product` or `OrderLine` calculates its own subtotal. |
| **3** | **Controller** | Delegate UI/system events to a non-UI coordinator class. | `UserController` coordinates `login()` via `AuthService`. |
| **4** | **Low Coupling** | Minimize inter-class dependencies using interfaces. | `Customer` interacts with `Order` via abstractions. |
| **5** | **High Cohesion** | Keep a class tightly focused on one cohesive set of tasks. | `ShoppingCart` manages cart items, not authentication. |
| **6** | **Polymorphism** | Replace type-checking `if/else` or `switch` blocks with polymorphic implementations. | `CreditCardProcessor` and `PayPalProcessor` implement `processPayment()`. |
| **7** | **Pure Fabrication** | Invent a non-domain helper/service class when assigning to a domain entity would hurt cohesion. | `LoggingService` or `UserRepository` (not real-world domain objects). |
| **8** | **Indirection** | Insert an intermediary to decouple two components. | `MessageRouter` / Mediator between `Sender` and `Receiver`. |
| **9** | **Protected Variations** | Shield stable modules from volatile parts behind a stable interface. | `Strategy` interface hiding interchangeable sorting or tax engines. |

**Why do we use it?**
GRASP gives teams a shared, objective vocabulary during PR reviews and design sessions to prevent Anemic Domain Models and God Objects.

**Interview answer**
"GRASP provides nine heuristics for assigning responsibilities in object-oriented design. We place logic with the Information Expert that owns the data, use Pure Fabrication like Repositories or LoggingService when keeping logic in a domain entity would break High Cohesion, and apply Indirection and Protected Variations to isolate volatile dependencies behind stable interfaces."

---

### Gang of Four (GoF) Design Patterns (Creational, Structural, Behavioral)

**What is it?**
The 23 classic GoF design patterns solve recurring object creation, composition, and communication problems—best applied pragmatically as **ad-hoc design principles**.

#### Quick-Recall Reference Map

| Category | Patterns & Real-World Usage |
| :--- | :--- |
| **Creational (5)** *(How objects are created)* | **Singleton** (shared config/pool—watch testability), **Factory Method** (subclasses choose concrete type), **Abstract Factory** (families of related cross-platform UI controls), **Builder** (step-by-step complex object construction), **Prototype** (cloning expensive objects like game entities). |
| **Structural (7)** *(How objects are composed)* | **Adapter** (convert incompatible legacy/3rd-party interface), **Bridge** (decouple abstraction from implementation like Window vs. OS renderer), **Composite** (tree hierarchies like files/folders or DOM), **Decorator** (dynamically wrap behavior like logging/caching without subclassing), **Facade** (simple API over a complex subsystem), **Flyweight** (share intrinsic state across millions of fine-grained objects like text glyphs), **Proxy** (surrogate controlling access, lazy init, caching, remote calls). |
| **Behavioral (11)** *(How objects collaborate)* | **Chain of Responsibility** (Express/ASP.NET middleware pipeline), **Command** (encapsulate requests for queues & undo/redo), **Memento** (capture/restore internal state snapshots), **Observer** (one-to-many pub/sub events, RxJS), **Mediator** (centralize complex component communication), **State** (swap behavior by internal state machine), **Strategy** (interchangeable algorithms like sorting/pricing), **Template Method** (base class skeleton with overridable steps), **Iterator** (sequential collection traversal), **Visitor** (add operations to an object hierarchy without modifying classes), **Interpreter** (parse simple domain grammars/expressions). |

**Why do we use it?**
Patterns give engineers a shared shorthand (*"let's put a Facade in front of the billing SDK and use Strategy for discount rules"*) and prevent reinventing fragile custom solutions.

**Interview answer**
"GoF patterns organize proven design solutions into Creational, Structural, and Behavioral groups. At Lead level, the key is pragmatic judgment—using Adapter to isolate legacy integrations, Strategy to eliminate brittle conditionals, Decorator or Proxy for cross-cutting concerns, and Chain of Responsibility for request pipelines, while avoiding Cargo Cult overuse where a simple function suffices."

---

### UI & Application Architecture Patterns (MVC, MV*, Flux, Redux)

**What is it?**
Patterns for separating UI rendering from data and business logic:
- **MVC (Model-View-Controller)**: Model holds data/logic, View renders UI, Controller handles input and updates both.
- **MV\* (`MVP` / `MVVM`)**: In **MVP**, the Presenter owns all view logic (high testability); in **MVVM**, the ViewModel exposes reactive state with two-way data binding (e.g., Angular/Knockout).
- **Flux**: Enforces strict **unidirectional data flow** (`View → Action → Dispatcher → Store → View`) to stop cascading two-way update loops.
- **Redux**: Refines Flux around 3 strict rules: **Single Source of Truth** (one state tree), **State is Read-Only** (mutated only via dispatched Actions), and **Pure Reducers** (pure functions returning new immutable state).

**Why do we use it?**
Clear UI architecture prevents business logic from leaking into templates and makes complex state transitions predictable, debuggable, and testable.

**Interview answer**
"UI architectures evolved from MVC and MVVM's two-way binding toward unidirectional data flow in Flux and Redux to eliminate hard-to-trace cascading state updates. Redux guarantees predictable transitions through a single immutable store, read-only state changed only via Actions, and pure Reducers—which simplifies debugging, time-travel inspection, and unit testing in large apps."

---

### Software Anti-Patterns (All 14 Pitfalls)

**What is it?**
Recurring but counterproductive design habits that degrade maintainability and velocity:
1. **Big Ball of Mud**: No recognizable architecture or boundaries.
2. **Spaghetti Code**: Tangled control flow and deeply nested conditionals.
3. **Golden Hammer**: Forcing one familiar tool (e.g., SQL DB) onto every problem.
4. **Reinventing the Wheel**: Building custom frameworks instead of proven libraries.
5. **God Object**: One massive class doing business logic, DB, and UI (violates SRP).
6. **Lava Flow**: Obsolete legacy code nobody dares delete.
7. **Poltergeist**: Useless pass-through intermediary classes adding no value.
8. **Premature Optimization**: Complicating code for speed before profiling bottlenecks.
9. **Copy-Paste Programming**: Duplicating blocks instead of abstracting shared logic.
10. **Stovepipe System**: Siloed systems built by teams with no shared integration strategy.
11. **Magic Numbers**: Unexplained hard-coded literals scattered in code.
12. **Shotgun Surgery**: One business rule change requires tiny edits across dozens of files.
13. **Cargo Cult Programming**: Copying patterns without understanding why they exist.
14. **Dead Code**: Unreachable or unused code cluttering the repository.

**Why do we use it?**
Recognizing anti-patterns early in design docs and PR reviews lets a Lead stop architectural rot before it becomes expensive Technical Debt.

**Interview answer**
"Anti-patterns are early warning signs of architectural decay—from macro issues like Big Ball of Mud and Stovepipe Systems to code-level issues like God Objects, Shotgun Surgery, Lava Flow, and Premature Optimization. As a Lead, I catch them early during design reviews and enforce static analysis, clear module boundaries, and profiling-first optimization."

---

### Declarative vs. Imperative & Functional Programming (FP)

**What is it?**
- **Imperative Programming** describes *how* to compute step by step by mutating state (classic procedural/OOP loops).
- **Declarative Programming** describes *what* outcome you want (SQL, HTML, JSX, FP pipelines).
- **Functional Programming (FP)**—rooted in Alonzo Church's **Lambda Calculus**—treats computation as evaluating **Pure Functions** over **Immutable** data using **First-Class / Higher-Order Functions** (`map`, `filter`, `reduce`) and **Predicates** (boolean-returning functions).

**Why do we use it?**
Pure functions + immutability give **Referential Transparency**, effortless unit testing, simpler debugging, and lock-free parallel execution.
*Crucial Assessment Distinction*: **Purity vs. Idempotence**—a Pure Function has *zero* side effects; an **Idempotent** operation (like `HTTP PUT`) *can* mutate external state, as long as repeating it with the same input leaves the system in the exact same state.

**Interview answer**
"Imperative code specifies step-by-step state mutations, whereas declarative code and Functional Programming describe desired transformations using pure functions and immutable data. Minimizing side effects gives us referential transparency, easier testing, and safe concurrency—though we balance FP with pragmatism to avoid over-abstraction or excessive memory allocation. And unlike pure functions, idempotent operations like HTTP PUT may have side effects, provided repeated calls yield the same final state."

---

### Currying, Partial Application, Composition, Memoization & Monads

**What is it?**
Core FP techniques used in production TypeScript/JavaScript projects:
- **Currying**: Transforming a multi-argument function `f(a, b, c)` into a chain of single-argument (unary) functions `f(a)(b)(c)`.
- **Partial Application**: Fixing a subset of arguments upfront (e.g., `greet.bind(null, 'Hello')`) to produce a specialized function with fewer parameters.
- **Function Composition**: Chaining small pure functions so the output of one feeds the next (`addTwo(square(x))`).
- **Memoization**: Caching return values of expensive pure functions by input key (`Map`) to avoid redundant recomputation (e.g., turning exponential Fibonacci into linear time).
- **Recursion vs. Tail Recursion**: Recursion breaks problems into subproblems (clean for trees, but uses stack frames); **Tail Recursion** places the recursive call in the final tail position so runtimes with TCO can reuse the stack frame.
- **Monads**: Composable containers (`Maybe`/`Option`, `Promise`) that sequence operations while safely encapsulating side effects, nullability, or async errors.

**Why do we use it?**
They turn repetitive imperative code into reusable, testable pipelines—often paired with TypeScript types, libraries like Ramda/Lodash-FP, and **Property-Based Testing** (QuickCheck, JSVerify).

**Interview answer**
"Currying converts a multi-arg function into unary steps, which makes Partial Application and Function Composition ergonomic for building data pipelines. Because pure functions are referentially transparent, we can apply Memoization to cache expensive calls, use Tail Recursion where stack depth matters, and rely on Monads like Option or Promise to sequence side effects and errors cleanly."

---

### OOP, Inversion of Control (IoC) & Dependency Injection (DI)

**What is it?**
**OOP** organizes code into Classes (blueprints) and Objects (instances with attributes & methods) around 4 pillars: **Encapsulation**, **Abstraction**, **Inheritance**, and **Polymorphism**.
- **Inversion of Control (IoC)**: Shifting object creation and lifecycle management from your class to an external framework/container.
- **Dependency Injection (DI)**: Passing dependencies from the outside via **Constructor Injection** (safest, guarantees required deps), **Setter Injection** (optional/swappable), or **Interface Injection**.

**Why do we use it?**
DI enables loose coupling, reduces initialization boilerplate, and makes unit testing trivial.
*Lead-Level Trade-offs (Disadvantages of DI)*:
1. Wiring errors can move from **compile time to runtime**.
2. Reflection/dynamic proxies can hinder IDE features (*Find References*, *Call Hierarchy*, automated refactoring).
3. Overusing complex containers adds learning curve and indirection overhead.

**Interview answer**
"Inversion of Control shifts object lifecycle management to a framework, and Dependency Injection implements it—preferably via Constructor Injection so dependencies are explicit and immutable. While DI dramatically improves loose coupling and unit testability, as a Lead I watch for its trade-offs: misconfigured containers pushing errors to runtime and reflection-heavy wiring hurting IDE navigation."

---

### Reactive Programming & The Actor Model

**What is it?**
Two paradigms built for high-concurrency, asynchronous, event-driven systems:
- **Reactive Programming**: Models async events and state changes as **Data Streams** (`Observables` following the Observer/Pub-Sub pattern). Pure **Operators** (`map`, `filter`, `switchMap`) transform streams—including **Higher-Order Streams** (streams of streams)—while explicit **Subscription / Unsubscription** prevents memory leaks.
- **Actor Model** (Carl Hewitt; Akka, Erlang): Concurrent computational entities (**Actors**) with **4 core properties**: **Concurrency** (run across threads/nodes), **Isolation** (private state, zero shared memory—no locks or data races), **Async Message Passing**, and **Sequential Mailbox Processing** (each actor processes one message at a time).

**Why do we use it?**
They eliminate callback hell and shared-memory race conditions in real-time, high-throughput systems—at the cost of a steeper learning curve, harder async stack-trace debugging, higher memory/startup overhead, and more complex concurrency testing.

**Interview answer**
"Reactive Programming models asynchronous events as composable Observable streams transformed by pure operators, avoiding callback hell when managing complex async UI or backend flows. For massive backend concurrency, the Actor Model eliminates shared-memory locks by isolating state inside actors that process asynchronous messages sequentially. Both paradigms boost resilience under load, though teams must plan for their steeper learning curve and harder async debugging."
