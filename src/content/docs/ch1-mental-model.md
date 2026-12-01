---
title: "Ch.2: How Rust Works"
description: "Compare JavaScript garbage collection with Rust ownership, static type checking and runtime validation. Understand the design principles behind Rust."
---

When learning Rust, the first thing you need to change isn't the syntax. It's **how you think**.

TypeScript and Rust are both strongly typed languages, but their approaches to safety are fundamentally different. Understanding this difference makes Rust's "strange" constraints feel logical rather than arbitrary.

---

## Axis 1: Runtime Safety vs. Compile-time Safety

### TypeScript's approach: best effort, but runtime is JavaScript

TypeScript is JavaScript with types layered on top. When you compile, you get a `.js` file, and the actual execution is handled by a JavaScript engine. That means TypeScript's type information disappears at runtime.

```typescript
// TypeScript: compiles fine
function greet(name: string): string {
  return `Hello, ${name}!`;
}

// What if it's called like this at runtime? → it just runs
console.log(greet(42 as any)); // Hello, 42!
```

TypeScript lets you bypass the type system with `as any` or type assertions. External data (API responses, localStorage, etc.) can't have its real type verified until runtime.

### Rust's approach: stronger compile-time guarantees

Safe Rust prevents many memory safety violations and data races through its type system and ownership rules. Compilation does not exclude panics, deadlocks, leaks, or logic errors; unsafe code must uphold additional invariants.

```rust
// Rust: if types don't match, it won't compile at all
fn greet(name: &str) -> String {
    format!("Hello, {}!", name)
}

greet(42); // compile error: expected `&str`, found integer
           // unsafe blocks still enforce ordinary type checking
```

| Aspect | TypeScript | Rust |
|--------|-----------|------|
| Type checking | Static type checks | Static type and ownership checks |
| Type representation | Most annotations are erased | Concrete representations and tags may remain |
| Check boundaries | `any` and assertions can weaken checks | `unsafe` retains ordinary type checking |
| Runtime errors | Exceptions and logic errors | Panics and logic errors |

---


![TypeScript and Rust both use static checks; external input still needs runtime parsing.](/diagrams/type-boundaries-en.svg)

## Axis 2: GC vs. Ownership

### TypeScript/JavaScript's approach: the Garbage Collector handles it

JavaScript manages memory automatically, although developers still need to consider allocation and retained references. Allocate a variable, and when you're done with it, the GC eventually cleans it up.

```typescript
// TypeScript: memory? don't worry about it
function createUsers(count: number): User[] {
  const users: User[] = [];
  for (let i = 0; i < count; i++) {
    users.push({ id: i, name: `User ${i}` }); // where's the memory allocated? doesn't matter
  }
  return users; // the GC will clean it up eventually
}
```

Convenient, but there are trade-offs:
- **GC pauses**: the program briefly stops when GC runs (a common cause of P99 latency spikes)
- **Unpredictable**: developers can't control when memory is freed
- **Overhead**: GC itself consumes CPU and memory

### Rust's approach: the compiler manages memory via Ownership

Rust has no GC. Instead, the **[Ownership](/glossary/#memory--ownership)** system lets the compiler determine at build time exactly when memory should be freed, and automatically inserts that deallocation code.

```rust
// Rust: the compiler automatically inserts memory deallocation code
fn create_users(count: usize) -> Vec<User> {
    let mut users = Vec::new(); // empty vector; no element allocation yet
    for i in 0..count {
        users.push(User { id: i, name: format!("User {}", i) });
    }
    users // ownership is transferred to the caller
} // when this block ends, users' memory is freed (unless ownership was transferred)
```

Without tracing GC pauses, latency can be easier to reason about. Values are normally dropped when their owner goes out of scope, though shared ownership and other runtime behavior can change when resources are released.

| Aspect | TypeScript (GC) | Rust (Ownership) |
|--------|----------------|-----------------|
| When memory is freed | Determined by GC | Usually when the owner leaves scope |
| Developer burden | None | Moderate (working with the Borrow Checker) |
| Runtime overhead | GC cost | Allocations, drops, and other runtime work |
| Memory leaks | Possible (if references are held) | Possible (e.g. reference cycles) |
| Latency predictability | GC can introduce pauses | No tracing GC pauses |

---

## Axis 3: Type erasure and generic implementation

### TypeScript's approach: convenience and flexibility

TypeScript maximizes JavaScript's flexibility while adding types. It has an expressive type system with union types, conditional types, template literal types, and more.

```typescript
// TypeScript: flexible type system
type Status = "pending" | "active" | "inactive";
type ApiResponse<T> = {
  data: T;
  status: Status;
  timestamp: number;
};

// convenience features: optional properties, default values, etc.
function createResponse<T>(data: T, status: Status = "active"): ApiResponse<T> {
  return { data, status, timestamp: Date.now() };
}
```

But these abstractions run at runtime too. Generic functions execute without type information at runtime, and some abstractions carry a performance cost.

### Rust's approach: minimizing abstraction overhead

Zero-cost abstractions aim to avoid unnecessary runtime overhead compared with a direct implementation. They do not guarantee identical machine code or performance.

```rust
// Rust: generic code can be specialized for concrete types
#[derive(Debug, Serialize)]
struct ApiResponse<T> {
    data: T,
    status: Status,
    timestamp: u64,
}

// Generic function: specialized per type at compile time (monomorphization)
// → no runtime type lookups, no dynamic dispatch
fn create_response<T>(data: T, status: Status) -> ApiResponse<T> {
    ApiResponse {
        data,
        status,
        timestamp: current_timestamp(),
    }
}
```

Iterator chains can optimize similarly to handwritten loops. Measure representative workloads rather than assuming identical assembly or performance.

---

## Summary: The Core Philosophy of Each Language

TypeScript adds static types to JavaScript's execution model. Rust combines static typing with ownership and lifetime rules to check resource management and memory safety.

Neither philosophy is wrong. TypeScript excels at development speed and has a massive ecosystem; Rust excels at safety and performance. Choose based on what you need.

Starting in the next chapter, we'll compare specific syntax side by side. Once you see how familiar TypeScript concepts are expressed in Rust, it'll feel more approachable than you might expect.

---

## Frontend Perspective Mapping

- Updating React state is fundamentally a question of "who owns this data?" → this maps directly to Rust's Ownership and mutable reference rules.
- Handling UI state updates after async operations means branching on "success/failure" → similar to Rust's [`Result<T, E>`](/glossary/#error-handling) model.
- Keeping state immutable reduces re-render bugs → aligns with Rust's default immutable model.

## Summary

- TypeScript's runtime is JavaScript, which limits type safety.
- Safe Rust guarantees memory safety, not application correctness.
- GC is convenient but introduces unpredictable latency.
- Ownership is how Rust achieves safety without a GC.
- Rust's abstractions carry no performance cost.

## Core Code

```rust runnable
fn main() {
    let input = ["42", "hello"];
    for text in input {
        match text.parse::<u32>() {
            Ok(value) => println!("{value}"),
            Err(_) => println!("Invalid number: {text}"),
        }
    }
}
```

## Common Mistakes

- Trying to bypass Rust the same way you'd use `as any` in TypeScript.
- Assuming that any language without a GC must be difficult.
- Misreading Rust code under the assumption that "abstraction = slow."

## Practice

Predict the output of the parsing example before opening it. Explain why invalid input is still a runtime concern.

<details>
<summary>Check your approach</summary>

`parse` returns `Result`; the compiler checks how you handle the possible error, not that the input is valid.

</details>

## Chapter Connections

Continue with [Ch.3: Syntax basics](/ch2-syntax/).
