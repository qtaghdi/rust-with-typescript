---
title: "Ch.2: Rust의 동작 원리"
description: "JavaScript의 가비지 컬렉션과 Rust의 소유권, 정적 타입 검사와 런타임 검증을 비교하며 Rust의 동작 원리를 이해합니다."
---

Rust를 배울 때 가장 먼저 바꿔야 하는 건 문법이 아닙니다. **생각하는 방식**입니다.

TypeScript와 Rust는 둘 다 강타입 언어지만, 안전성을 달성하는 방법과 그 철학이 근본적으로 다릅니다. 이 차이를 이해하면 Rust의 "이상한" 제약들이 왜 존재하는지 납득이 됩니다.

---

## 축 1: 런타임 안전성 vs 컴파일 타임 안전성

### TypeScript의 방식: JavaScript 위의 정적 타입 검사

TypeScript는 JavaScript에 타입을 얹은 언어입니다. 컴파일하면 `.js` 파일이 나오고, 실제 실행은 JavaScript 엔진이 합니다. 이 말은 TypeScript의 타입 정보가 런타임에는 사라진다는 뜻입니다.

```typescript
// TypeScript: 컴파일은 통과
function greet(name: string): string {
  return `Hello, ${name}!`;
}

// 런타임에 이렇게 호출되면? → 그냥 실행됨
console.log(greet(42 as any)); // Hello, 42!
```

TypeScript는 `as any`나 타입 단언(type assertion)으로 타입 시스템을 우회할 수 있습니다. 외부 데이터(API 응답, localStorage 등)는 런타임까지 실제 타입을 알 수 없습니다.

### Rust의 방식: 더 강한 컴파일 타임 보장

안전한 Rust는 타입 시스템과 소유권을 통해 메모리 안전성 위반과 데이터 레이스를 방지합니다. 하지만 컴파일에 성공해도 패닉, 데드락, 메모리 누수, 논리 오류는 발생할 수 있으며 `unsafe` 코드에서는 별도의 안전 조건을 지켜야 합니다.

```rust
// Rust: 타입이 맞지 않으면 컴파일 자체가 안 됨
fn greet(name: &str) -> String {
    format!("Hello, {}!", name)
}

greet(42); // 컴파일 에러: expected `&str`, found integer
           // unsafe 블록에서도 일반 타입 검사는 유지됩니다.
```

| 관점 | TypeScript | Rust |
|------|-----------|------|
| 타입 검사 | 컴파일 시 | 컴파일 시, 소유권과 수명도 검사 |
| 타입 표현 | 대부분의 타입 주석은 실행 전에 제거됨 | 구체 타입의 표현과 필요한 태그가 남을 수 있음 |
| 검사 범위 | `any`, 타입 단언은 정적 검사를 완화함 | `unsafe`도 일반 타입 검사를 유지함 |
| 런타임 오류 | 예외, 논리 오류 등 | 패닉, 논리 오류 등 |

---


![TypeScript와 Rust 모두 정적으로 검사하지만 외부 입력은 실행 중에 검증합니다.](/diagrams/type-boundaries-ko.svg)

## 축 2: GC vs Ownership

### TypeScript와 JavaScript: 가비지 컬렉터가 메모리 관리

JavaScript에서는 메모리 해제를 직접 호출할 필요가 없지만, 메모리 할당과 참조 유지에는 주의해야 합니다. 변수를 만들면 메모리가 할당되고, 더 이상 쓰지 않으면 GC가 나중에 정리합니다.

```typescript
// TypeScript: 메모리? 신경 쓰지 않아도 됨
function createUsers(count: number): User[] {
  const users: User[] = [];
  for (let i = 0; i < count; i++) {
    users.push({ id: i, name: `User ${i}` }); // 메모리 어디서 할당? 몰라도 됨
  }
  return users; // GC가 언젠가 정리해줄 거야
}
```

편리하지만 트레이드오프가 있습니다:
- **GC pause**: GC가 돌 때 프로그램이 잠깐 멈춤 (P99 레이턴시 스파이크 원인)
- **예측 불가**: 메모리 해제 시점을 개발자가 제어할 수 없음
- **오버헤드**: GC 자체가 CPU와 메모리를 씀

### Rust의 방식: Ownership으로 컴파일러가 메모리 관리

Rust는 GC가 없습니다. 대신 **[Ownership](/ko/glossary/#메모리--소유권)** 시스템으로 컴파일러가 어느 시점에 메모리를 해제할지를 빌드 타임에 결정하고, 그 해제 코드를 자동으로 삽입합니다.

```rust
// Rust: 컴파일러가 메모리 해제 코드를 자동 삽입
fn create_users(count: usize) -> Vec<User> {
    let mut users = Vec::new(); // 빈 벡터, 아직 원소용 힙 메모리를 할당하지 않음
    for i in 0..count {
        users.push(User { id: i, name: format!("User {}", i) });
    }
    users // 소유권이 호출자에게 이전됨
} // 이 블록을 벗어나면 users의 메모리가 해제됨 (단, 소유권이 이전되지 않았다면)
```

추적형 GC에 의한 일시 정지가 없어 지연 시간을 예측하기 쉬워질 수 있습니다. 값은 보통 소유자의 스코프가 끝날 때 해제되지만, 공유 소유권이나 다른 런타임 동작에 따라 해제 시점이 달라질 수 있습니다.

| 관점 | TypeScript (GC) | Rust (Ownership) |
|------|----------------|-----------------|
| 메모리 해제 시점 | GC가 결정 | 일반적으로 소유자의 스코프 종료 시 |
| 개발자가 고려할 점 | 참조 유지와 할당 | 소유권, 빌림, 수명 |
| 런타임 오버헤드 | GC 비용 | 할당과 해제 등의 비용 |
| 메모리 누수 | 가능 (참조 유지 시) | 가능 (순환 참조 등) |
| 레이턴시 예측성 | GC에 의한 일시 정지 가능 | 추적형 GC에 의한 일시 정지 없음 |

---

## 축 3: 타입 소거와 제네릭의 구현 방식

### TypeScript의 방식: 편의성과 유연성

TypeScript는 JavaScript의 유연함을 최대한 살리면서 타입을 추가했습니다. Union 타입, 조건부 타입, 템플릿 리터럴 타입 등 표현력이 풍부합니다.

```typescript
// TypeScript: 유연한 타입 시스템
type Status = "pending" | "active" | "inactive";
type ApiResponse<T> = {
  data: T;
  status: Status;
  timestamp: number;
};

// 편의 기능: 선택적 프로퍼티, 기본값 등
function createResponse<T>(data: T, status: Status = "active"): ApiResponse<T> {
  return { data, status, timestamp: Date.now() };
}
```

TypeScript의 타입 수준 제네릭은 컴파일 후 제거됩니다. 함수 본문의 실제 JavaScript 연산은 실행되므로, 타입 추상화와 런타임 연산 비용을 구분해야 합니다.

### Rust의 방식: 추가 비용을 줄이는 추상화

제로코스트 추상화는 고수준 API를 사용해도 같은 작업을 직접 구현한 것과 비교해 불필요한 런타임 비용을 줄이려는 설계 원칙입니다. 모든 구현의 성능이나 기계어가 동일하다는 보장은 아닙니다.

```rust
// Rust: 제네릭은 구체 타입별로 특수화될 수 있음
#[derive(Debug, Serialize)]
struct ApiResponse<T> {
    data: T,
    status: Status,
    timestamp: u64,
}

// 제네릭 함수: 컴파일 시 각 타입별로 특수화(monomorphization)됨
// → 런타임에 타입 정보 조회 없음, 동적 디스패치 없음
fn create_response<T>(data: T, status: Status) -> ApiResponse<T> {
    ApiResponse {
        data,
        status,
        timestamp: current_timestamp(),
    }
}
```

이터레이터는 직접 작성한 반복문과 비슷하게 최적화될 수 있습니다. 실제 성능은 빌드 옵션, 데이터, 연산에 따라 달라지므로 필요한 경우 측정해야 합니다.

---

## 정리: 두 언어의 핵심 철학

TypeScript는 JavaScript의 실행 모델을 유지하면서 정적 타입 정보를 추가합니다. Rust는 정적 타입 검사에 소유권과 수명 규칙을 결합해 자원 관리와 메모리 안전성까지 검사합니다.

두 철학 중 어느 게 옳다는 게 아닙니다. TypeScript는 빠른 개발 속도와 거대한 생태계가 강점이고, Rust는 안전성과 성능이 강점입니다. 용도에 따라 선택하면 됩니다.

다음 챕터부터는 구체적인 문법을 하나씩 비교합니다. TypeScript에서 익숙한 개념이 Rust에서 어떻게 표현되는지 보면, 생각보다 친숙하게 느껴질 겁니다.

---

## 프론트 관점 매핑

- React의 상태 전달과 Rust의 소유권은 같은 개념이 아닙니다. 다만 데이터에 접근하거나 변경할 책임을 구분한다는 관점에서 비교할 수 있습니다.
- 비동기 작업 후 UI 상태 갱신은 "실패/성공"을 분기한다 → Rust의 [`Result<T, E>`](/ko/glossary/#에러-처리) 모델과 유사하다.
- 불변성을 유지하면 리렌더 버그가 줄어든다 → Rust의 기본 불변(immutable) 모델과 철학이 맞닿아 있다.

## 요약

- TypeScript는 런타임이 JS이므로 타입 안전성이 제한된다.
- 안전한 Rust는 메모리 안전성을 보장하지만 프로그램의 정확성까지 보장하지는 않는다.
- GC는 편리하지만 일부 작업이 실행 지연에 영향을 줄 수 있습니다.
- Ownership은 GC 없이도 안전성을 확보하는 방법이다.
- Rust의 추상화는 불필요한 성능 비용을 줄이는 것을 목표로 합니다.

## 핵심 코드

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

## 자주 하는 실수

- TypeScript의 `as any` 감각으로 Rust를 우회하려 한다.
- GC가 없는 언어는 무조건 어렵다고 단정한다.
- "추상화 = 느리다"는 가정으로 Rust 코드를 오해한다.

## 연습

숫자 변환 예제의 출력을 먼저 예상하고, 잘못된 입력이 여전히 런타임에 처리되어야 하는 이유를 설명해 보세요.

<details>
<summary>풀이 방향 확인</summary>

`parse`의 반환값은 `Result`입니다. 컴파일러는 입력 자체가 유효한지 대신 오류 처리 방식을 검사합니다.

</details>

## 챕터 연결

다음 챕터: [Ch.3: 문법 기초](/ko/ch2-syntax/)에서 이어서 학습하세요.
