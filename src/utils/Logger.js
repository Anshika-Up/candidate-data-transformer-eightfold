/**
 * Purpose: Centralized logging utility.
 * Inputs: Strings or objects to log.
 * Outputs: Console output.
 * Dependencies: None.
 * Why this module exists: Prevents scattered console.log() calls and allows log levels.
 */
export class Logger {
    static info(message) { console.log(`[INFO] ${message}`); }
    static warn(message) { console.warn(`[WARN] ${message}`); }
    static error(message, err) { console.error(`[ERROR] ${message}`, err || ''); }
    static debug(message) { console.debug(`[DEBUG] ${message}`); }
}