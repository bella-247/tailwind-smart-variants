/**
 * A condition that applies classes ONLY when true (no fallback)
 * @example [isLoading, 'opacity-50 cursor-wait']
 */

export type ConditionIfOnly = [boolean, string];

/**
 * A condition that applies different classes for true/false
 * @example [isActive, 'bg-green-500', 'bg-gray-200']
 */

export type ConditionIfElse = [boolean, string, string];

/**
 * Union type for all possible condition tuples
 */

export type Condition = ConditionIfOnly | ConditionIfElse;

/**
 * Helper type to check if a condition has a false class
 */

export type HasFalseClass<T extends Condition> = T extends [
    boolean,
    string,
    string,
]
    ? true
    : false;

export interface DebugSource {
    type: "base" | "condition";
    index?: number;
    condition?: boolean;
    value: string;
    skipped?: boolean;
}

export interface TwConfig {
    /** Enable debug logging */
    debug: boolean;
    /** Log level: 'silent' = no logs, 'basic' = just result, 'verbose' = full tree */
    level: "silent" | "basic" | "verbose";
}

/**
 * Per-call options (reserved for future use)
 */
export interface TwOptions {
    debug?: boolean;
    level?: "silent" | "basic" | "verbose";
}
