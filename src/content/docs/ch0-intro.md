---
title: "Ch.1: Introduction"
description: "Discover what Rust offers beyond TypeScript, when its memory safety and performance matter, and how to start learning without a C or C++ background."
---

You're already doing great work with TypeScript; so why bother learning Rust?

Honestly? You don't have to. You can build excellent services with Node.js and TypeScript, and countless production servers are running just fine right now. But have you ever run into situations like these?

## How to use this guide

Read the comparisons, predict output before revealing it, and try the exercises. Some snippets are fragments that belong in `fn main()` or the documented project context. View output reveals output verified during the build.

## Things Every TypeScript Developer Has Experienced

### "Why is this undefined?"

```typescript
interface User {
  profile?: {
    address?: {
      city?: string;
    };
  };
}

const user: User = fetchUser(); // something goes wrong at runtime
console.log(user.profile?.address?.city ?? "Unknown"); // types look fine, but...
```

TypeScript checks types at compile time, but **it makes no guarantees about what actually happens at runtime.** Sneak in an `any`, or have an external API return data that doesn't match the spec, and it all falls apart.

### "How much memory is this thing using?"

Node.js servers tend to creep up in memory usage over time. The Garbage Collector decides when to clean up, and every time it runs, the server pauses briefly; those GC pauses are often the culprit behind P99 latency spikes.

### "I wish just this one part were faster..."

CPU-intensive work like image processing, encryption, or parsing hits a wall in TypeScript. You end up reaching for `worker_threads`, strapping on a C++ native addon, or making HTTP requests to a Python service; awkward architectures all around.

---

## What Rust Solves

Rust addresses these problems **at the language design level**.

### 1. More checks at compile time

TypeScript's type checking verifies "this value should be a string" at compile time. Rust goes a step further; **memory access, null dereferences, and data races** are all checked at compile time too. Bugs that would only blow up at runtime get caught during the build.

```rust
// This code won't even compile
let x: Option<String> = None;
println!("{}", x); // compile error: can't print an Option directly
                   // the compiler asks: "what do you want to do if it's None?"
```

### 2. Memory safety without a garbage collector

Rust uses ownership and deterministic destruction to manage resources without a tracing garbage collector. This avoids GC pauses, but allocation, locking, and other work can still affect latency. Memory leaks are also possible, for example through reference-counted cycles.

### 3. C/C++-level performance, modern syntax

Rust pursues "zero-cost abstractions." Writing high-level code still compiles down to optimized machine code. That's why Cloudflare Workers, parts of AWS Lambda, the Linux kernel, and Android core components are being written in Rust.

---

## Why Rust Is a Natural Fit for TypeScript Developers

If you write TypeScript, you already understand the value of the safety net that types provide. If you're the person who pushes back when teammates want to use `any`, and you prefer compile-time errors over runtime ones, **Rust's strictness won't feel alien.** Rust extends this familiar idea to ownership and lifetimes, but it serves different goals from TypeScript.

There is a learning curve, of course. Ownership and the Borrow Checker will make you feel like you're fighting the compiler at first. But once you win that fight, you can ship code with genuine confidence that it's safe.

---

## What This Book Covers

This is not a Rust primer. It's **a Rust context guide for TypeScript developers**.

- TypeScript and Rust code are placed side by side so you can see "this is that"
- It directly answers the question "why does this work in JS but not in Rust?"
- Practical examples cover HTTP APIs, JSON handling, and error handling

If you're a working TypeScript developer who wants to pick up Rust, this book will make that journey a little less painful.

Let's get started.

---

## Summary

- TypeScript is only safe at compile time; at runtime, it's still JavaScript.
- Rust blocks memory and concurrency errors at compile time.
- Safe memory management is possible without a GC.
- Rust shines wherever you need performance.
- Learning Rust is fundamentally about shifting how you think, not just learning syntax.

## Core Code

```rust runnable
fn main() {
    let message = "Rust guarantees more things at compile time.";
    println!("{}", message);
}
```

## Common Mistakes

- Treating Rust as a superset of TypeScript.
- Missing the premise that "if it compiles, it's safe."
- Viewing Ownership as a syntax problem rather than understanding the philosophy.

## Practice

Find one bug that TypeScript's static checks cannot catch in unvalidated API data. Describe where runtime validation belongs.

<details>
<summary>Check your approach</summary>

Use unknown input and distinguish a type assertion from a runtime check.

</details>

## Preview of the Next Chapter

Continue with [Ch.2: How Rust works](/ch1-mental-model/).
