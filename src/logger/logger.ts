type Logger = {
    log: (...args: unknown[]) => void;
};

const logger: Logger | undefined =
    typeof globalThis !== "undefined" && "console" in globalThis
        ? (globalThis as { console?: Logger }).console
        : undefined;

export { logger };
