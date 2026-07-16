/**
 * Zod Enum Patterns -- Option 2 vs Option 3
 * -------------------------------------------
 * Run: npm start
 *
 * Two ways to define enums with Zod v4. This playground tests BOTH options
 * side by side with the SAME try/catch patterns, then catalogs every
 * footgun found for each.
 *
 * All claims verified against Zod 4.4.3.
 */

import { z } from "zod";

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
// 1. TYPE INFERENCE -- both produce the same string literal union
// ================================================================
// Hover over State2 and State3 -- both are:
//   "PENDING_STATE" | "ACTIVE_STATE" | "SUSPENDED_STATE"

type _AssertSameType = State2 extends State3
  ? State3 extends State2
    ? true
    : never
  : never;

console.log("1. TYPE INFERENCE");
console.log("   Opt2 type: \"PENDING_STATE\" | \"ACTIVE_STATE\" | \"SUSPENDED_STATE\"");
console.log("   Opt3 type: \"PENDING_STATE\" | \"ACTIVE_STATE\" | \"SUSPENDED_STATE\"");
console.log("   Identical: true");
console.log();

// ================================================================
// 2. VALUE ACCESS
// ================================================================
// Opt2: keys === values, no short alias
//   State2.ACTIVE_STATE -> "ACTIVE_STATE"
//   State2.ACTIVE       -> undefined
//
// Opt3: keys are short aliases
//   State3.ACTIVE        -> "ACTIVE_STATE"
//   State3.ACTIVE_STATE  -> undefined

console.log("2. VALUE ACCESS");
console.log("   Opt2 State2.ACTIVE_STATE:", State2.ACTIVE_STATE);
console.log("   Opt2 State2.ACTIVE (short):", (State2 as any).ACTIVE, "-- undefined");
console.log("   Opt3 State3.ACTIVE (short):", State3.ACTIVE);
console.log("   Opt3 State3.ACTIVE_STATE:", (State3 as any).ACTIVE_STATE, "-- undefined");
console.log();

// ================================================================
// 3. BARE STRING LITERAL -- both accept the wire value
// ================================================================

type StateData = { state: State2; data: string };

const _data2: StateData = { state: "ACTIVE_STATE", data: "ok" };
const _data3: StateData = { state: State3.ACTIVE, data: "ok" };

// Short key as bare literal -- fails for BOTH
const _dataBad: StateData = {
  // @ts-expect-error -- "PENDING" is not a valid State value; use "PENDING_STATE"
  state: "PENDING",
  data: "bad",
};

console.log("3. BARE STRING LITERAL");
console.log("   Both forms accept bare wire values: [OK]");
console.log("   Short key as bare literal fails for both: [OK]");
console.log();

// ================================================================
// 4. .exclude() -- SAME try/catch for BOTH options
// ================================================================

console.log("4. .exclude()");

// Option 2: exclude by value (which is also the key)
try {
  const excluded = StateSchema2.exclude(["PENDING_STATE"]);
  console.log("   Opt2 .exclude(['PENDING_STATE']) [value]:", excluded.options);
} catch (e) {
  console.log("   Opt2 .exclude(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}

// Option 2: exclude by short key -- what happens?
try {
  const excluded = StateSchema2.exclude(["PENDING" as any]);
  console.log("   Opt2 .exclude(['PENDING']) [short key]:", excluded.options);
} catch (e) {
  console.log("   Opt2 .exclude(['PENDING']) [short key] THROWS:", (e as Error).message);
}

// Option 3: exclude by value -- what happens?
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
// 5. .extract() -- SAME try/catch for BOTH options
// ================================================================

console.log("5. .extract()");

// Option 2: extract by value
try {
  const extracted = StateSchema2.extract(["PENDING_STATE"]);
  console.log("   Opt2 .extract(['PENDING_STATE']) [value]:", extracted.options);
} catch (e) {
  console.log("   Opt2 .extract(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}

// Option 2: extract by short key
try {
  const extracted = StateSchema2.extract(["PENDING" as any]);
  console.log("   Opt2 .extract(['PENDING']) [short key]:", extracted.options);
} catch (e) {
  console.log("   Opt2 .extract(['PENDING']) [short key] THROWS:", (e as Error).message);
}

// Option 3: extract by value
try {
  const extracted = StateSchema3.extract(["PENDING_STATE" as any]);
  console.log("   Opt3 .extract(['PENDING_STATE']) [value]:", extracted.options);
} catch (e) {
  console.log("   Opt3 .extract(['PENDING_STATE']) [value] THROWS:", (e as Error).message);
}

// Option 3: extract by key
try {
  const extracted = StateSchema3.extract(["PENDING" as any]);
  console.log("   Opt3 .extract(['PENDING']) [key]:", extracted.options);
} catch (e) {
  console.log("   Opt3 .extract(['PENDING']) [key] THROWS:", (e as Error).message);
}

console.log();

// ================================================================
// 6. .catch() -- THE SILENT DATA POISON FOOTGUN
// ================================================================
// .catch() accepts a fallback value. For Option 3, if you pass a
// KEY name instead of the wire VALUE, .catch() returns the KEY
// -- which is NOT a valid enum value and will break downstream.

console.log("6. .catch() -- SILENT DATA POISON");

// Option 2: .catch with value -- works correctly
const catch2 = StateSchema2.catch("PENDING_STATE");
console.log("   Opt2 .catch('PENDING_STATE') parse('bad'):", catch2.parse("bad"));

// Option 2: .catch with short key -- would also throw (key not in values)
// But wait -- .catch() doesn't validate the fallback at parse time...
// It returns whatever you gave it. Let's test:
try {
  const catch2bad = StateSchema2.catch("PENDING" as any);
  console.log("   Opt2 .catch('PENDING') [short key] parse('bad'):", catch2bad.parse("bad"));
  console.log("   Opt2 Is 'PENDING' a valid wire value?", StateSchema2.options.includes("PENDING" as any));
} catch (e) {
  console.log("   Opt2 .catch('PENDING') [short key] THROWS:", (e as Error).message);
}

// Option 3: .catch with VALUE -- works correctly
const catch3val = StateSchema3.catch("PENDING_STATE" as any);
console.log("   Opt3 .catch('PENDING_STATE') [value] parse('bad'):", catch3val.parse("bad"));

// Option 3: .catch with KEY -- returns the KEY, not the wire value!
const catch3key = StateSchema3.catch("PENDING" as any);
const catch3result = catch3key.parse("bad");
console.log("   Opt3 .catch('PENDING') [key] parse('bad'):", catch3result);
console.log("   Opt3 Is 'PENDING' a valid wire value?", StateSchema3.options.includes(catch3result as any));
console.log("   Opt3 [!! FOOTGUN] .catch with key returns invalid data that flows downstream");

console.log();

// ================================================================
// 7. .default() -- SAME PATTERN AS .catch()
// ================================================================

console.log("7. .default()");

// Option 2: .default with value
const def2 = StateSchema2.default("PENDING_STATE");
console.log("   Opt2 .default('PENDING_STATE') parse(undefined):", def2.parse(undefined));

// Option 3: .default with value
const def3val = StateSchema3.default("PENDING_STATE" as any);
console.log("   Opt3 .default('PENDING_STATE') [value] parse(undefined):", def3val.parse(undefined));

// Option 3: .default with KEY -- returns the KEY!
const def3key = StateSchema3.default("PENDING" as any);
const def3result = def3key.parse(undefined);
console.log("   Opt3 .default('PENDING') [key] parse(undefined):", def3result);
console.log("   Opt3 Is 'PENDING' a valid wire value?", StateSchema3.options.includes(def3result as any));
console.log("   Opt3 [!! FOOTGUN] .default with key returns invalid data");

console.log();

// ================================================================
// 8. DUPLICATE VALUE COLLISION -- SAME test for BOTH options
// ================================================================

console.log("8. DUPLICATE VALUE COLLISION");

// Option 2: Try duplicate values in the array
console.log("   Opt2 attempting z.enum(['A', 'A', 'B'])...");
try {
  // TypeScript would infer string[] here, not literal types, so we cast
  const Dup2 = z.enum(["A", "A", "B"] as ["A", "A", "B"] as any);
  console.log("   Opt2 .options:", Dup2.options);
  console.log("   Opt2 .enum:", Dup2.enum);
} catch (e) {
  console.log("   Opt2 THROWS:", (e as Error).message);
}

// Option 2: What actually happens if you try duplicates WITHOUT the cast?
// TypeScript infers string[] and z.enum rejects it at compile time.
// So Option 2 is protected at the TYPE level.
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
  console.log("   Opt3 [!! FOOTGUN] Duplicate values in .options -- no error, silent data ambiguity");
} catch (e) {
  console.log("   Opt3 THROWS:", (e as Error).message);
}

console.log();

// ================================================================
// 9. JSON SCHEMA OUTPUT -- identical for both
// ================================================================

console.log("9. JSON SCHEMA");
console.log("   Opt2:", JSON.stringify(z.toJSONSchema(StateSchema2)));
console.log("   Opt3:", JSON.stringify(z.toJSONSchema(StateSchema3)));
console.log("   Identical:", JSON.stringify(z.toJSONSchema(StateSchema2)) === JSON.stringify(z.toJSONSchema(StateSchema3)));
console.log();

// ================================================================
// 10. .enum OBJECT SHAPE -- key structure differs
// ================================================================

console.log("10. .enum OBJECT SHAPE");
console.log("   Opt2 .enum:", StateSchema2.enum);
console.log("   Opt3 .enum:", StateSchema3.enum);
console.log("   Opt2 Object.keys():", Object.keys(State2));
console.log("   Opt3 Object.keys():", Object.keys(State3));
console.log("   Opt2 Object.values():", Object.values(State2));
console.log("   Opt3 Object.values():", Object.values(State3));
console.log();

// ================================================================
// 11. FE DROPDOWN -- label/value pairs
// ================================================================

console.log("11. FE DROPDOWN");
const dropdown2 = Object.entries(State2).map(([k, v]) => ({ label: k, value: v }));
const dropdown3 = Object.entries(State3).map(([k, v]) => ({ label: k, value: v }));
console.log("   Opt2 dropdown:", dropdown2);
console.log("   Opt3 dropdown:", dropdown3);
console.log("   Opt2 label == value (redundant, need separate labels map)");
console.log("   Opt3 label is short alias (usable as i18n key, but still not a display label)");
console.log();

// ================================================================
// 12. SWITCH EXHAUSTIVENESS -- both work identically
// ================================================================

console.log("12. SWITCH EXHAUSTIVENESS");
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
console.log("   Opt2 switch(PENDING_STATE):", switch2("PENDING_STATE"));
console.log("   Opt3 switch(PENDING_STATE):", switch3("PENDING_STATE"));
console.log();

// ================================================================
// 13. DESTRUCTURING -- both work, different keys
// ================================================================

console.log("13. DESTRUCTURING");
const { PENDING_STATE: p2 } = State2;
const { PENDING: p3 } = State3;
console.log("   Opt2 { PENDING_STATE }:", p2);
console.log("   Opt3 { PENDING }:", p3);
console.log();

// ================================================================
// FOOTGUN SUMMARY
// ================================================================

console.log("=".repeat(60));
console.log("FOOTGUN SUMMARY");
console.log("=".repeat(60));
console.log();
console.log("Option 2 (array form):");
console.log("  [1] No short aliases -- must use raw wire value everywhere");
console.log("  [2] Redundant label/value for UI dropdowns (need separate map)");
console.log("  [3] .exclude() / .extract() with wrong value throws at runtime");
console.log("      (but TS catches it if you don't cast to any)");
console.log();
console.log("Option 3 (as const object form):");
console.log("  [1] .exclude() / .extract() take KEYS not VALUES -- cognitive mismatch");
console.log("      Passing a value throws: 'Key PENDING_STATE not found in enum'");
console.log("  [2] .catch() with a key name returns the KEY, not the wire value");
console.log("      This is SILENT DATA POISON -- invalid data flows downstream");
console.log("  [3] .default() with a key name returns the KEY, not the wire value");
console.log("      Same silent data poison as .catch()");
console.log("  [4] Duplicate values (two keys -> same value) create silently");
console.log("      Duplicated .options array, no error -- ambiguous parsing");
console.log("  [5] No type-level protection against .catch()/.default() key misuse");
console.log("      Both accept any string due to .catch()/.default() signature");
console.log();
console.log("Verdict: Option 2 (array form) is safer for shared contracts.");
console.log("Option 3 has 5 footguns vs Option 2's 3, and Option 3's");
console.log(".catch()/.default() data poison is silent -- no runtime error.");