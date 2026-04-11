import { TwConfig } from "../types/types";

let config: TwConfig = {
    debug: false,
    level: "basic",
};

export function getConfig(): TwConfig {
    return { ...config };
}

export function setConfig(options: Partial<TwConfig>): void {
    config = { ...config, ...options };
}

export function enableDebug(level: TwConfig["level"] = "verbose"): void {
    config.debug = true;
    config.level = level;
}

export function disableDebug(): void {
    config.debug = false;
    config.level = "basic";
}
