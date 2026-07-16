/**
 * Zod Enum Patterns -- Option 2 vs Option 3
 * -----------------------------------------
 * Run: npm start
 *
 * Two ways to define enums with Zod v4. This playground lets you compare
 * the type-level and runtime ergonomics side by side.
 *
 * Verdict: Option 2 (array form) is recommended for sc-shared-contracts.
 * Option 3 (as const object) has two footguns that Option 2 avoids.
 *
 * Hover over any type/variable in your editor to see the inferred types.
 * Watch the console output to see runtime behavior differences.
 */

import { z } from "zod";

// ===============================================================
// OPTION 2 -- Array form (RECOMMENDED)
// ===============================================================

export const StateSchema2 = z.enum([
  "PENDING_STATE",
  "ACTIVE_STATE",
  "SUSPENDED_STATE",
]);

/** The type -- use in interfaces, DTOs, type annotations */
export type State2 = z.infer<typeof StateSchema2>;

/** The value object -- use State2.PENDING_STATE instead of bare strings */
export const State2 = StateSchema2.enum;

// ===============================================================
// OPTION 3 -- as const object form
// ===============================================================

export const State3Seed = {
  PENDING: "PENDING_STATE",
  ACTIVE: "ACTIVE_STATE",
  SUSPENDED: "SUSPENDED_STATE",
} as const;

export const StateSchema3 = z.enum(State3Seed);

export type State3 = z.infer<typeof StateSchema3>;

export const State3 = StateSchema3.enum;

// ===============================================================
// 1. TYPE INFERENCE -- both produce the same string literal union
// ===============================================================
//
// Hover over State2 and State3 -- both are:
//   "PENDING_STATE" | "ACTIVE_STATE" | "SUSPENDED_STATE"

type _AssertSameType = State2 extends State3
  ? State3 extends State2
    ? true
    : never
  : never;

// ===============================================================
// 2. VALUE ACCESS -- named alias vs raw string
// ===============================================================
//
// Option 2: keys === values, no short alias
//   State2.ACTIVE_STATE [OK] -> "ACTIVE_STATE"
//   State2.ACTIVE        [X] undefined -- no such key
//
// Option 3: keys are short aliases
//   State3.ACTIVE        [OK] -> "ACTIVE_STATE"
//   State3.ACTIVE_STATE  [X] undefined -- no such key

console.log("== 2. VALUE ACCESS ==");
console.log("Opt2 State2.ACTIVE_STATE:", State2.ACTIVE_STATE);
console.log("Opt3 State3.ACTIVE:", State3.ACTIVE);

// ===============================================================
// 3. BARE STRING LITERAL -- both accept the wire value
// ===============================================================

type StateData = { state: State2; data: string };

const data2: StateData = { state: "ACTIVE_STATE", data: "ok" }; // [OK]
const data3: StateData = { state: State3.ACTIVE, data: "ok" }; // [OK] -- State3.ACTIVE is "ACTIVE_STATE"

// Short key name as bare literal -- FAILS for both (keys aren't wire values)
const _dataBad: StateData = {
  // @ts-expect-error -- "PENDING" is not a valid State value; use "PENDING_STATE"
  state: "PENDING",
  data: "bad",
};

console.log("== 3. BARE STRING LITERAL ==");
console.log("Both forms accept bare wire values [OK]");
console.log("Short key as bare literal fails for both [OK]");

// ===============================================================
// 4. .exclude() -- THE FOOTGUN
// ===============================================================
//
// Option 2: .exclude() takes the enum VALUES (which are also the keys)
//   StateSchema2.exclude(["PENDING_STATE"])  [OK]
//
// Option 3: .exclude() takes the enum KEYS, not the values
//   StateSchema3.exclude(["PENDING"])          [OK]
//   StateSchema3.exclude(["PENDING_STATE"])    [X] runtime error!
//
// TypeScript catches the type mismatch for Option 3, but it's a
// cognitive mismatch: you parse/assign with values, but exclude with keys.

console.log("\n== 4. .exclude() ==");

// Option 2 -- works with values
const excluded2 = StateSchema2.exclude(["PENDING_STATE"]);
console.log("Opt2 .exclude(['PENDING_STATE']):", excluded2.options);

// Option 3 -- works with KEYS (not values!)
const excluded3 = StateSchema3.exclude(["PENDING"]);
console.log("Opt3 .exclude(['PENDING']):", excluded3.options);

// Option 3 -- passing a VALUE throws at runtime
try {
  StateSchema3.exclude(["PENDING_STATE" as string as never]);
} catch (e) {
  console.log("Opt3 .exclude(['PENDING_STATE']) THROWS:", (e as Error).message);
}

// TypeScript also catches it at compile time -- hover over the line below:
//
// StateSchema3.exclude(["PENDING_STATE"])
//                         ~~~~~~~~~~~~~~~
// Type '"PENDING_STATE"' is not assignable to '"PENDING" | "ACTIVE" | "SUSPENDED"

// ===============================================================
// 5. JSON SCHEMA OUTPUT -- identical (both produce standard enum)
// ===============================================================

console.log("\n== 5. JSON SCHEMA ==");
console.log("Opt2:", JSON.stringify(z.toJSONSchema(StateSchema2)));
console.log("Opt3:", JSON.stringify(z.toJSONSchema(StateSchema3)));
console.log("Identical:", JSON.stringify(z.toJSONSchema(StateSchema2)) === JSON.stringify(z.toJSONSchema(StateSchema3)));

// ===============================================================
// 6. .enum OBJECT SHAPE -- key structure differs
// ===============================================================

console.log("\n== 6. .enum OBJECT SHAPE ==");
console.log("Opt2 .enum:", StateSchema2.enum);
console.log("Opt3 .enum:", StateSchema3.enum);

// ===============================================================
// 7. FE DROPDOWN -- Option 3 gives free label/value split
// ===============================================================

console.log("\n== 7. FE DROPDOWN ==");

const dropdown2 = Object.entries(State2).map(([k, v]) => ({ label: k, value: v }));
console.log("Opt2 dropdown:", dropdown2);

const dropdown3 = Object.entries(State3).map(([k, v]) => ({ label: k, value: v }));
console.log("Opt3 dropdown:", dropdown3);

// Option 3's label is a short alias. But UI labels are a FE concern --
// a separate labels map keeps the contract pure:
export const StateLabels: Record<State2, string> = {
  PENDING_STATE: "Pending",
  ACTIVE_STATE: "Active",
  SUSPENDED_STATE: "Suspended",
};

// ===============================================================
// 8. DUPLICATE VALUE COLLISION -- Option 3 only !
// ===============================================================

console.log("\n== 8. DUPLICATE VALUE COLLISION ==");

const CollidingSeed = {
  PENDING: "PENDING_STATE",
  WAITING: "PENDING_STATE", // same value, different key -- backwards-compat alias
  ACTIVE: "ACTIVE_STATE",
} as const;

const CollidingSchema = z.enum(CollidingSeed);
console.log("Opt3 colliding .options:", CollidingSchema.options); // ["PENDING_STATE", "PENDING_STATE", "ACTIVE_STATE"] -- duplicated!
console.log("Opt3 colliding parse:", CollidingSchema.parse("PENDING_STATE")); // can't tell which key it came from

// Option 2 is immune -- the array form can't have duplicate strings
// without TypeScript inferring `string` instead of literal types

console.log("\n== DONE ==");
console.log("Verdict: Option 2 (array form) for sc-shared-contracts.");
console.log("Option 3 footguns: .exclude() key/value mismatch, duplicate value collision.");
console.log("Option 3 benefit: short aliases -- but FE labels belong in a separate map.");