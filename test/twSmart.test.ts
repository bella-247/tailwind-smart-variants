import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "../src/index";

interface TwVariantValue {
    [key : string] : string | TwVariants | undefined };
interface TwVariants Record<string, TwVariantValue>;
type TwCondition = [
    condition: boolean,
    trueClasses: string,
    falseClasses?: string,
];

type TwFn = (base: string, ...args: Array<TwCondition | TwVariants>) => string;

const tw = (api as Record<string, unknown>).tw as TwFn | undefined;
const enableDebug = (api as Record<string, unknown>).enableDebug as
    | (() => void)
    | undefined;

function requireTw(): TwFn {
    expect(tw, "Expected src/index.ts to export tw(base, ...args)").toBeTypeOf(
        "function",
    );
    return tw as TwFn;
}

describe("tw API contract (README v1)", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("exports tw as a function", () => {
        expect(tw).toBeTypeOf("function");
    });

    it("applies base classes when only base is provided", () => {
        const result = requireTw()("px-4 py-2 rounded bg-blue-500 text-white");
        expect(result).toBe("px-4 py-2 rounded bg-blue-500 text-white");
    });

    it("supports one condition tuple with true/false branches", () => {
        const result = requireTw()("px-4 py-2 rounded", [
            true,
            "bg-green-500 text-white",
            "bg-gray-200",
        ]);
        expect(result).toBe("px-4 py-2 rounded bg-green-500 text-white");
    });

    it("uses tuple falseClasses when condition is false", () => {
        const result = requireTw()("px-4 py-2 rounded", [
            false,
            "bg-green-500 text-white",
            "bg-gray-200",
        ]);
        expect(result).toBe("px-4 py-2 rounded bg-gray-200");
    });

    it("allows falseClasses to be omitted", () => {
        const result = requireTw()("px-4 py-2 rounded", [
            false,
            "bg-green-500 text-white",
        ]);
        expect(result).toBe("px-4 py-2 rounded");
    });

    it("supports multiple condition tuples", () => {
        const result = requireTw()(
            "px-4 py-2 rounded",
            [true, "bg-green-500 text-white", "bg-gray-200"],
            [true, "opacity-50 cursor-wait"],
            [false, "border-red-500", "border-gray-300"],
        );
        expect(result).toBe(
            "px-4 py-2 rounded bg-green-500 text-white opacity-50 cursor-wait border-gray-300",
        );
    });

    it("supports pseudo-classes and breakpoints via variant object", () => {
        const result = requireTw()("text-sm", {
            hover: "bg-blue-500",
            focus: "ring-2 ring-blue-400",
            sm: "text-base",
            md: { hover: "bg-blue-600" },
        });
        expect(result).toBe(
            "text-sm hover:bg-blue-500 focus:ring-2 focus:ring-blue-400 sm:text-base md:hover:bg-blue-600",
        );
    });

    it("supports dark and light variant keys", () => {
        const result = requireTw()("px-4", {
            dark: "text-white bg-black",
            light: "text-black bg-white",
        });
        expect(result).toBe(
            "px-4 dark:text-white dark:bg-black light:text-black light:bg-white",
        );
    });

    it("merges conflicting Tailwind classes with tailwind-merge", () => {
        const result = requireTw()(
            "px-4 px-2",
            [true, "px-8"],
            { sm: "px-1" },
            { sm: "px-6" },
        );
        expect(result).toBe("px-8 sm:px-6");
    });

    it("handles README full example shape", () => {
        const result = requireTw()("text-sm", [true, "p-2", "p-4"], {
            hover: "bg-blue-500",
            focus: "ring-2 ring-blue-400",
            sm: "text-base",
            md: { hover: "bg-blue-600" },
            dark: "text-white",
        });

        expect(result).toBe(
            "text-sm p-2 hover:bg-blue-500 focus:ring-2 focus:ring-blue-400 sm:text-base md:hover:bg-blue-600 dark:text-white",
        );
    });
});

describe("debug mode contract (README v1)", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("exports enableDebug", () => {
        expect(enableDebug).toBeTypeOf("function");
    });

    it("logs class origin details when debug is enabled", () => {
        expect(
            enableDebug,
            "Expected src/index.ts to export enableDebug()",
        ).toBeTypeOf("function");

        const logSpy = vi.spyOn(console, "log").mockImplementation(() => {
            return;
        });

        (enableDebug as () => void)();
        requireTw()("px-4 py-2", [true, "bg-green-500", "bg-gray-200"]);

        expect(logSpy).toHaveBeenCalled();
        const allLogText = logSpy.mock.calls.flat().join(" ");
        expect(allLogText).toContain("tw");
        expect(allLogText).toContain("base");
        expect(allLogText).toContain("condition 1");
    });
});
