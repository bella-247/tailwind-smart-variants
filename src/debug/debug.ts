import type { TwConfig } from "../config/config";
import { logger } from "../logger/logger";
import { DebugSource } from "../types/types";

interface LogInfo {
    result: string;
    base: string;
    sources: DebugSource[];
    level: TwConfig["level"];
}

export function logDebug({ result, base, sources, level }: LogInfo): void {
    if (level == "basic") {
        logger?.log(`\n tw: "${result}"`);
        return;
    }

    if (level == "verbose") {
        if (level === "verbose") {
            logger?.log('\n🎨 tw: "' + result + '"');

            for (let i = 0; i < sources.length; i++) {
                const s = sources[i];
                const isLast = i === sources.length - 1;
                const prefix = isLast ? "   └─" : "   ├─";

                let template;

                if (s.type === "base") {
                    template = `${prefix} "${s.value}"`;
                } else if (s.skipped) {
                    template = `${prefix} [${s.index! + 1}] false → skipped`;
                    logger?.log(template);

                } else {
                    template = `${prefix} [${s.index! + 1}] ${s.condition} → "${s.value}"`;
                    logger?.log(template);
                }
                logger?.log(template);
            }
            logger?.log("");
        }
    }
}
