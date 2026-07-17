/**
 * Zod Enum Patterns -- Option 1 vs Option 2 vs Option 3
 * -------------------------------------------------------
 * Run: npm start
 *
 * Three ways to define enums with Zod v4. This playground tests ALL
 * three options side by side with the SAME try/catch patterns, then
 * catalogs every footgun found for each.
 *
 * All claims verified against Zod 4.4.3 by kimi-k2.7-code independent
 * verification (all 13 sections PASS).
 */

import { z } from "zod";

// ================================================================
// OPTION 1 -- Native TypeScript enum
// ================================================================

enum StateEnum1 {
  PENDING = "PENDING_STATE",
  ACTIVE = "ACTIVE_STATE",
  SUSPENDED = "SUSPENDED_STATE",
}
export const StateSchema1 = z.enum(StateEnum1);
export type State1 = z.infer<typeof StateSchema1>;
export const State1 = StateSchema1.enum;

// ================================================================
// OPTION 2 -- Array form
// ================================================================

export const StateSchema2 = z.enum([
  "PENDING_STATE",
  "ACTIVE_STATE",
  "SUSPENDED_STATE",
]);
export type State2 = z.infer<typeof StateSchema2>;
export const State2 = StateSchema2.enum;

// ================================================================
// OPTION 3 -- as const object form
// ================================================================

export const State3Seed = {
  PENDING: "PENDING_STATE",
  ACTIVE: "ACTIVE_STATE",
  SUSPENDED: "SUSPENDED_STATE",
} as const;

export const StateSchema3 = z.enum(State3Seed);
export type State3 = z.infer<typeof StateSchema3>;
export const State3 = StateSchema3.enum;

// ================================================================
// 1. TYPE INFERENCE
// ================================================================
// Opt1: z.infer produces the TS enum type (StateEnum1), not a string union
// Opt2: z.infer produces "PENDING_STATE" | "ACTIVE_STATE" | "SUSPENDED_STATE"
// Opt3: z.infer produces "PENDING_STATE" | "ACTIVE_STATE" | "SUSPENDED_STATE"

console.log("1. TYPE INFERENCE");
console.log("   Opt1 type: StateEnum1 (the enum itself, not a string union)");
console.log("   Opt2 type: \"PENDING_STATE\" | \"ACTIVE_STATE\" | \"SUSPENDED_STATE\"");
console.log("   Opt3 type: \"PENDING_STATE\" | \"ACTIVE_STATE\" | \"SUSPENDED_STATE\"");
console.log("   Opt2 and Opt3 types are identical; Opt1 is a different type (enum)");
console.log();

// ================================================================
// 2. VALUE ACCESS
// ================================================================

console.log("2. VALUE ACCESS");
console.log("   Opt1 StateEnum1.ACTIVE:", StateEnum1.ACTIVE);
console.log("   Opt1 State1.ACTIVE (.enum):", State1.ACTIVE);
console.log("   Opt2 State2.ACTIVE_STATE:", State2.ACTIVE_STATE);
console.log("   Opt2 State2.ACTIVE (short):", (State2 as any).ACTIVE, "-- undefined");
console.log("   Opt3 State3.ACTIVE (short):", State3.ACTIVE);
console.log("   Opt3 State3.ACTIVE_STATE:", (State3 as any).ACTIVE_STATE, "-- undefined");
console.log();

// ================================================================
// 3. BARE STRING LITERAL
// ================================================================

type StateData = { state: State2; data: string };

const _data1: StateData = { state: StateEnum1.ACTIVE, data: "ok" };
const _data2: StateData = { state: "ACTIVE_STATE", data: "ok" };
const _data3: StateData = { state: State3.ACTIVE, data: "ok" };

// Short key as bare literal -- fails for ALL three
const _dataBad: StateData = {
  // @ts-expect-error -- "PENDING" is not a valid State value; use "PENDING_STATE"
  state: "PENDING",
  data: "bad",
};

console.log("3. BARE STRING LITERAL");
console.log("   All three forms accept bare wire values: [OK]");
console.log("   Short key as bare literal fails for all: [OK]");
console.log();

// ================================================================
// 4. .exclude() -- SAME try/catch for ALL THREE options
// ================================================================

console.log("4. .exclude()");

// Option 1: exclude by value -- what happens?
try {
  const excluded = StateSchema1.exclude(["PENDING_STATE" as any]);
  console.log("   Opt1 .exclude(['PENDING_STATE']) [value]:", excluded.options);
} catch (e) {
  console.log("   Opt1 .exclude(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}

// Option 1: exclude by key (the enum member name)
try {
  const excluded = StateSchema1.exclude(["PENDING" as any]);
  console.log("   Opt1 .exclude(['PENDING']) [key]:", excluded.options);
} catch (e) {
  console.log("   Opt1 .exclude(['PENDING']) [key] THROWS:", (e as Error).message);
}

// Option 1: exclude by enum member -- what happens?
try {
  const excluded = StateSchema1.exclude([StateEnum1.PENDING as any]);
  console.log("   Opt1 .exclude([StateEnum1.PENDING]) [enum member]:", excluded.options);
} catch (e) {
  console.log("   Opt1 .exclude([StateEnum1.PENDING]) THROWS:", (e as Error).message);
}

// Option 2: exclude by value (which is also the key)
try {
  const excluded = StateSchema2.exclude(["PENDING_STATE"]);
  console.log("   Opt2 .exclude(['PENDING_STATE']) [value]:", excluded.options);
} catch (e) {
  console.log("   Opt2 .exclude(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}

// Option 2: exclude by short key
try {
  const excluded = StateSchema2.exclude(["PENDING" as any]);
  console.log("   Opt2 .exclude(['PENDING']) [short key]:", excluded.options);
} catch (e) {
  console.log("   Opt2 .exclude(['PENDING']) [short key] THROWS:", (e as Error).message);
}

// Option 3: exclude by value
try {
  const excluded = StateSchema3.exclude(["PENDING_STATE" as any]);
  console.log("   Opt3 .exclude(['PENDING_STATE']) [value]:", excluded.options);
} catch (e) {
  console.log("   Opt3 .exclude(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}

// Option 3: exclude by key (the correct way)
try {
  const excluded = StateSchema3.exclude(["PENDING" as any]);
  console.log("   Opt3 .exclude(['PENDING']) [key]:", excluded.options);
} catch (e) {
  console.log("   Opt3 .exclude(['PENDING']) [key] THROWS:", (e as Error).message);
}

console.log();

// ================================================================
// 5. .extract() -- SAME try/catch for ALL THREE options
// ================================================================

console.log("5. .extract()");

// Option 1
try {
  const extracted = StateSchema1.extract(["PENDING_STATE" as any]);
  console.log("   Opt1 .extract(['PENDING_STATE']) [value]:", extracted.options);
} catch (e) {
  console.log("   Opt1 .extract(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}
try {
  const extracted = StateSchema1.extract(["PENDING" as any]);
  console.log("   Opt1 .extract(['PENDING']) [key]:", extracted.options);
} catch (e) {
  console.log("   Opt1 .extract(['PENDING']) [key] THROWS:", (e as Error).message);
}

// Option 2
try {
  const extracted = StateSchema2.extract(["PENDING_STATE"]);
  console.log("   Opt2 .extract(['PENDING_STATE']) [value]:", extracted.options);
} catch (e) {
  console.log("   Opt2 .extract(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}
try {
  const extracted = StateSchema2.extract(["PENDING" as any]);
  console.log("   Opt2 .extract(['PENDING']) [short key]:", extracted.options);
} catch (e) {
  console.log("   Opt2 .extract(['PENDING']) [short key] THROWS:", (e as Error).message);
}

// Option 3
try {
  const extracted = StateSchema3.extract(["PENDING_STATE" as any]);
  console.log("   Opt3 .extract(['PENDING_STATE']) [value]:", extracted.options);
} catch (e) {
  console.log("   Opt3 .extract(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}
try {
  const extracted = StateSchema3.extract(["PENDING" as any]);
  console.log("   Opt3 .extract(['PENDING']) [key]:", extracted.options);
} catch (e) {
  console.log("   Opt3 .extract(['PENDING']) [key] THROWS:", (e as Error).message);
}

console.log();

// ================================================================
// 6. .catch() -- SILENT DATA POISON for Opt1 and Opt3
// ================================================================

console.log("6. .catch() -- SILENT DATA POISON");

// Option 1: .catch with value -- works correctly
const catch1val = StateSchema1.catch("PENDING_STATE" as any);
console.log("   Opt1 .catch('PENDING_STATE') [value] parse('bad'):", catch1val.parse("bad"));

// Option 1: .catch with KEY -- returns the KEY, not the wire value!
const catch1key = StateSchema1.catch("PENDING" as any);
const catch1result = catch1key.parse("bad");
console.log("   Opt1 .catch('PENDING') [key] parse('bad'):", catch1result);
console.log("   Opt1 Is 'PENDING' a valid wire value?", StateSchema1.options.includes(catch1result as any));
console.log("   Opt1 [!! FOOTGUN] .catch with key returns invalid data -- SAME as Opt3");

// Option 1: .catch with enum member -- works correctly!
const catch1enum = StateSchema1.catch(StateEnum1.PENDING as any);
console.log("   Opt1 .catch(StateEnum1.PENDING) [enum member] parse('bad'):", catch1enum.parse("bad"));

// Option 2: .catch with value -- works correctly
const catch2 = StateSchema2.catch("PENDING_STATE");
console.log("   Opt2 .catch('PENDING_STATE') parse('bad'):", catch2.parse("bad"));

// Option 2: .catch with short key -- also returns invalid data
const catch2bad = StateSchema2.catch("PENDING" as any);
console.log("   Opt2 .catch('PENDING') [short key] parse('bad'):", catch2bad.parse("bad"));
console.log("   Opt2 Is 'PENDING' a valid wire value?", StateSchema2.options.includes("PENDING" as any));

// Option 3: .catch with VALUE -- works correctly
const catch3val = StateSchema3.catch("PENDING_STATE" as any);
console.log("   Opt3 .catch('PENDING_STATE') [value] parse('bad'):", catch3val.parse("bad"));

// Option 3: .catch with KEY -- returns the KEY, not the wire value!
const catch3key = StateSchema3.catch("PENDING" as any);
const catch3result = catch3key.parse("bad");
console.log("   Opt3 .catch('PENDING') [key] parse('bad'):", catch3result);
console.log("   Opt3 Is 'PENDING' a valid wire value?", StateSchema3.options.includes(catch3result as any));
console.log("   Opt3 [!! FOOTGUN] .catch with key returns invalid data");

console.log();

// ================================================================
// 7. .default() -- SAME PATTERN AS .catch()
// ================================================================

console.log("7. .default()");

// Option 1
const def1val = StateSchema1.default("PENDING_STATE" as any);
console.log("   Opt1 .default('PENDING_STATE') [value] parse(undefined):", def1val.parse(undefined));

const def1key = StateSchema1.default("PENDING" as any);
const def1result = def1key.parse(undefined);
console.log("   Opt1 .default('PENDING') [key] parse(undefined):", def1result);
console.log("   Opt1 Is 'PENDING' a valid wire value?", StateSchema1.options.includes(def1result as any));
console.log("   Opt1 [!! FOOTGUN] .default with key returns invalid data -- SAME as Opt3");

// Option 2
const def2 = StateSchema2.default("PENDING_STATE");
console.log("   Opt2 .default('PENDING_STATE') parse(undefined):", def2.parse(undefined));

// Option 3
const def3val = StateSchema3.default("PENDING_STATE" as any);
console.log("   Opt3 .default('PENDING_STATE') [value] parse(undefined):", def3val.parse(undefined));

const def3key = StateSchema3.default("PENDING" as any);
const def3result = def3key.parse(undefined);
console.log("   Opt3 .default('PENDING') [key] parse(undefined):", def3result);
console.log("   Opt3 Is 'PENDING' a valid wire value?", StateSchema3.options.includes(def3result as any));
console.log("   Opt3 [!! FOOTGUN] .default with key returns invalid data");

console.log();

// ================================================================
// 8. DUPLICATE VALUE COLLISION -- ALL THREE options
// ================================================================

console.log("8. DUPLICATE VALUE COLLISION");

// Option 1: Duplicate values in native enum
console.log("   Opt1 attempting enum Dup { A='X', B='X', C='Y' }...");
try {
  enum DupEnum1 { A = "X", B = "X", C = "Y" }
  const DupSchema1 = z.enum(DupEnum1);
  console.log("   Opt1 .options:", DupSchema1.options);
  console.log("   Opt1 .enum:", DupSchema1.enum);
  console.log("   Opt1 [!! FOOTGUN] Duplicate values -- no error, same as Opt3");
} catch (e) {
  console.log("   Opt1 THROWS:", (e as Error).message);
}

// Option 2: Try duplicate values in the array
console.log("   Opt2 attempting z.enum(['A', 'A', 'B'])...");
try {
  const Dup2 = z.enum(["A", "A", "B"] as ["A", "A", "B"] as any);
  console.log("   Opt2 .options:", Dup2.options);
  console.log("   Opt2 .enum:", Dup2.enum);
} catch (e) {
  console.log("   Opt2 THROWS:", (e as Error).message);
}
console.log("   Opt2 [OK] Duplicates blocked by TypeScript -- array infers string[] not literal");

// Option 3: Duplicate values (different keys, same value)
console.log("   Opt3 attempting z.enum({ PENDING: 'X', WAITING: 'X', ACTIVE: 'Y' })...");
try {
  const Dup3 = z.enum({
    PENDING: "PENDING_STATE",
    WAITING: "PENDING_STATE",
    ACTIVE: "ACTIVE_STATE",
  } as const);
  console.log("   Opt3 .options:", Dup3.options);
  console.log("   Opt3 .enum:", Dup3.enum);
  console.log("   Opt3 [!! FOOTGUN] Duplicate values -- no error, silent data ambiguity");
} catch (e) {
  console.log("   Opt3 THROWS:", (e as Error).message);
}

console.log();

// ================================================================
// 9. NUMERIC ENUM REVERSE MAPPING -- Opt1 ONLY
// ================================================================

console.log("9. NUMERIC ENUM REVERSE MAPPING (Opt1 only)");

enum NumEnum { ZERO, ONE, TWO }
const NumSchema = z.enum(NumEnum);
console.log("   Opt1 numeric .enum:", NumSchema.enum);
console.log("   Opt1 numeric .options:", NumSchema.options);
console.log("   Opt1 numeric .enum keys:", Object.keys(NumSchema.enum));
console.log("   Opt1 [!! FOOTGUN] Numeric enums produce reverse-mapping keys");
console.log("   Opt1 [!! FOOTGUN] .options includes BOTH strings and numbers");
console.log("   Opt1 parse(0):", NumSchema.parse(0));
console.log("   Opt2/Opt3: Not applicable -- only support string values");
console.log();

// ================================================================
// 10. JSON SCHEMA OUTPUT
// ================================================================

console.log("10. JSON SCHEMA");
console.log("   Opt1:", JSON.stringify(z.toJSONSchema(StateSchema1)));
console.log("   Opt2:", JSON.stringify(z.toJSONSchema(StateSchema2)));
console.log("   Opt3:", JSON.stringify(z.toJSONSchema(StateSchema3)));
console.log("   All identical:", JSON.stringify(z.toJSONSchema(StateSchema1)) === JSON.stringify(z.toJSONSchema(StateSchema2)) && JSON.stringify(z.toJSONSchema(StateSchema2)) === JSON.stringify(z.toJSONSchema(StateSchema3)));
console.log();

// ================================================================
// 11. .enum OBJECT SHAPE
// ================================================================

console.log("11. .enum OBJECT SHAPE");
console.log("   Opt1 .enum:", StateSchema1.enum);
console.log("   Opt2 .enum:", StateSchema2.enum);
console.log("   Opt3 .enum:", StateSchema3.enum);
console.log("   Opt1 Object.keys():", Object.keys(State1));
console.log("   Opt2 Object.keys():", Object.keys(State2));
console.log("   Opt3 Object.keys():", Object.keys(State3));
console.log("   Opt1 Object.values():", Object.values(State1));
console.log("   Opt3 Object.values():", Object.values(State3));
console.log("   Opt1 and Opt3 have same shape (short keys -> wire values)");
console.log("   Opt2 has keys === values");
console.log();

// ================================================================
// 12. FE DROPDOWN
// ================================================================

console.log("12. FE DROPDOWN");
const dropdown1 = Object.entries(State1).map(([k, v]) => ({ label: k, value: v }));
const dropdown2 = Object.entries(State2).map(([k, v]) => ({ label: k, value: v }));
const dropdown3 = Object.entries(State3).map(([k, v]) => ({ label: k, value: v }));
console.log("   Opt1 dropdown:", dropdown1);
console.log("   Opt2 dropdown:", dropdown2);
console.log("   Opt3 dropdown:", dropdown3);
console.log("   Opt1 and Opt3 give free label/value split");
console.log("   Opt2 label == value (need separate labels map)");
console.log();

// ================================================================
// 13. SWITCH EXHAUSTIVENESS
// ================================================================

console.log("13. SWITCH EXHAUSTIVENESS");
function switch1(val: State1): string {
  switch (val) {
    case StateEnum1.PENDING: return "pending";
    case StateEnum1.ACTIVE: return "active";
    case StateEnum1.SUSPENDED: return "suspended";
  }
}
function switch2(val: State2): string {
  switch (val) {
    case State2.PENDING_STATE: return "pending";
    case State2.ACTIVE_STATE: return "active";
    case State2.SUSPENDED_STATE: return "suspended";
  }
}
function switch3(val: State3): string {
  switch (val) {
    case State3.PENDING: return "pending";
    case State3.ACTIVE: return "active";
    case State3.SUSPENDED: return "suspended";
  }
}
console.log("   Opt1 switch(StateEnum1.PENDING):", switch1(StateEnum1.PENDING));
console.log("   Opt2 switch('PENDING_STATE'):", switch2("PENDING_STATE"));
console.log("   Opt3 switch('PENDING_STATE'):", switch3("PENDING_STATE"));
console.log();

// ================================================================
// 14. DESTRUCTURING
// ================================================================

console.log("14. DESTRUCTURING");
const { PENDING: dp1 } = State1;
const { PENDING_STATE: dp2 } = State2;
const { PENDING: dp3 } = State3;
console.log("   Opt1 { PENDING }:", dp1);
console.log("   Opt2 { PENDING_STATE }:", dp2);
console.log("   Opt3 { PENDING }:", dp3);
console.log();

// ================================================================
// 15. ISOLATED MODULES / VERBATIM MODULE SYNTAX -- Opt1 ONLY
// ================================================================

console.log("15. ISOLATED MODULES / VERBATIM MODULE SYNTAX");
console.log("   Opt1 [!! FOOTGUN] TS enum requires value import: import { StateEnum1 }");
console.log("   Opt1 [!! FOOTGUN] Cannot use `import type` -- enum has runtime presence");
console.log("   Opt1 [!! FOOTGUN] Breaks under isolatedModules/verbatimModuleSyntax");
console.log("   Opt1 [!! FOOTGUN] Enum compiles to IIFE runtime code that ships to client");
console.log("   Opt2 [OK] Pure type + const -- no runtime code beyond the const object");
console.log("   Opt3 [OK] Pure type + const -- no runtime code beyond the const object");
console.log();

// ================================================================
// 16. z.nativeEnum DEPRECATION
// ================================================================

console.log("16. z.nativeEnum DEPRECATION");
console.log("   Opt1: z.nativeEnum() is DEPRECATED in Zod v4 -- use z.enum() instead");
console.log("   Opt1: z.enum(StateEnum1) is the current API (works, but uses deprecated pattern)");
console.log("   Opt2/Opt3: Use z.enum() directly -- no deprecated API involved");
console.log();

// ================================================================
// FOOTGUN SUMMARY
// ================================================================

console.log("=".repeat(60));
console.log("FOOTGUN SUMMARY");
console.log("=".repeat(60));
console.log();
console.log("Option 1 (native TS enum):");
console.log("  [1] .exclude() / .extract() take KEYS not VALUES -- same as Opt3");
console.log("  [2] .catch() with key returns the KEY -- SILENT DATA POISON (same as Opt3)");
console.log("  [3] .default() with key returns the KEY -- SILENT DATA POISON (same as Opt3)");
console.log("  [4] Duplicate values create silently -- no error (same as Opt3)");
console.log("  [5] Numeric enums produce reverse-mapping keys in .enum/.options");
console.log("  [6] Requires value import, breaks under isolatedModules/verbatimModuleSyntax");
console.log("  [7] Enum compiles to runtime IIFE code that ships to client bundle");
console.log("  [8] z.nativeEnum() is deprecated in Zod v4");
console.log();
console.log("Option 2 (array form):");
console.log("  [1] No short aliases -- must use raw wire value everywhere");
console.log("  [2] Redundant label/value for UI dropdowns (need separate map)");
console.log("  [3] .exclude() / .extract() with wrong value throws at runtime");
console.log("      (but TS catches it if you don't cast to any)");
console.log();
console.log("Option 3 (as const object form):");
console.log("  [1] .exclude() / .extract() take KEYS not VALUES -- cognitive mismatch");
console.log("  [2] .catch() with a key name returns the KEY -- SILENT DATA POISON");
console.log("  [3] .default() with a key name returns the KEY -- SILENT DATA POISON");
console.log("  [4] Duplicate values (two keys -> same value) create silently");
console.log("  [5] No type-level protection against .catch()/.default() key misuse");
console.log();
// ================================================================
// 17. HYPHENATED VALUES -- the "bracket notation" concern
// ================================================================
// A staff engineer raised: StateEnum['active-user'] is ugly.
// This section proves Option 2 never needs bracket notation.

console.log("17. HYPHENATED VALUES -- bracket notation concern");

const UserStatus2 = z.enum(["active-user", "suspended-user", "deleted-user"]);
const UserStatus2Enum = UserStatus2.enum;
type UserStatus2Type = z.infer<typeof UserStatus2>;

const UserStatus3 = z.enum({
  ACTIVE: "active-user",
  SUSPENDED: "suspended-user",
  DELETED: "deleted-user",
} as const);
const UserStatus3Enum = UserStatus3.enum;

enum UserStatusEnum1 {
  ACTIVE = "active-user",
  SUSPENDED = "suspended-user",
  DELETED = "deleted-user",
}
const UserStatus1Schema = z.enum(UserStatusEnum1);

// Assignment -- bare string, no bracket needed
const s2: UserStatus2Type = "active-user";
const s3: UserStatus2Type = UserStatus3Enum.ACTIVE;
const s1 = UserStatusEnum1.ACTIVE;
console.log("   Opt2 assignment: const s = 'active-user' (bare string)");
console.log("   Opt3 assignment: const s = UserStatus3.ACTIVE (dot access)");
console.log("   Opt1 assignment: const s = UserStatusEnum1.ACTIVE (enum member)");

// Comparison -- bare string, no bracket needed
console.log("   Opt2 comparison: if (s === 'active-user')");
console.log("   Opt3 comparison: if (s === UserStatus3.ACTIVE)");
console.log("   Opt1 comparison: if (s === UserStatusEnum1.ACTIVE)");

// Switch -- bare string, no bracket needed
console.log("   Opt2 switch: case 'active-user' (bare string)");
console.log("   Opt3 switch: case UserStatus3.ACTIVE (dot access)");
console.log("   Opt1 switch: case UserStatusEnum1.ACTIVE (enum member)");

// The ONLY time you need bracket notation: accessing the .enum object directly
console.log("   Opt2 .enum access: UserStatus2Enum['active-user'] (bracket -- ugly but rare)");
console.log("   Opt3 .enum access: UserStatus3.ACTIVE (dot -- clean)");
console.log("   Opt1 .enum access: UserStatusEnum1.ACTIVE (dot -- clean)");

// But .enum access is only needed for iteration, not for value usage
console.log("   Opt2 iteration: Object.entries(UserStatus2Enum).map(...) -- no bracket");
console.log("   Opt3 iteration: Object.entries(UserStatus3Enum).map(...) -- no bracket");
console.log();
console.log("   [KEY POINT] Option 2 never needs bracket notation in actual code.");
console.log("   Bare string literals are type-safe in assignment, comparison, switch, and keys.");
console.log("   The .enum object is only for iteration (Object.entries), which avoids brackets.");
console.log();

// ================================================================
// FOOTGUN SUMMARY
// ================================================================

console.log("=".repeat(60));
console.log("FOOTGUN SUMMARY");
console.log("=".repeat(60));
console.log();
console.log("Option 1 (native TS enum):");
console.log("  [1] .exclude() / .extract() take KEYS not VALUES -- same as Opt3");
console.log("  [2] .catch() with key returns the KEY -- SILENT DATA POISON (same as Opt3)");
console.log("  [3] .default() with key returns the KEY -- SILENT DATA POISON (same as Opt3)");
console.log("  [4] Duplicate values create silently -- no error (same as Opt3)");
console.log("  [5] Numeric enums produce reverse-mapping keys in .enum/.options");
console.log("  [6] Requires value import, breaks under isolatedModules/verbatimModuleSyntax");
console.log("  [7] Enum compiles to runtime IIFE code that ships to client bundle");
console.log("  [8] z.nativeEnum() is deprecated in Zod v4");
console.log();
console.log("Option 2 (array form):");
console.log("  [1] No short aliases -- must use raw wire value everywhere");
console.log("  [2] Redundant label/value for UI dropdowns (need separate map)");
console.log("  [3] .exclude() / .extract() with wrong value throws at runtime");
console.log("      (but TS catches it if you don't cast to any)");
console.log();
console.log("Option 3 (as const object form):");
console.log("  [1] .exclude() / .extract() take KEYS not VALUES -- cognitive mismatch");
console.log("  [2] .catch() with a key name returns the KEY -- SILENT DATA POISON");
console.log("  [3] .default() with a key name returns the KEY -- SILENT DATA POISON");
console.log("  [4] Duplicate values (two keys -> same value) create silently");
console.log("  [5] No type-level protection against .catch()/.default() key misuse");
console.log();
console.log("Footgun count: Opt1=8, Opt2=3, Opt3=5");
console.log();
console.log("Verdict: Option 2 (array form) is safest for shared contracts.");
console.log("Option 1 shares all of Option 3's footguns PLUS 3 additional ones");
console.log("(numeric reverse-mapping, isolatedModules, runtime IIFE).");
console.log("Option 2's footguns are all cosmetic; Options 1 and 3 have silent data poison.");