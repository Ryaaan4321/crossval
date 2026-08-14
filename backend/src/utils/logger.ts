type LogMeta = unknown;

const isProd = process.env.NODE_ENV === 'production';
const timestamp = () => new Date().toISOString();
const format = (level: string, message: string) => `[${timestamp()}] [${level}] ${message}`;
export const logger = {
    info: (message: string, meta?: LogMeta) => {
        console.log(format('INFO', message), meta ?? '');
    },
    warn: (message: string, meta?: LogMeta) => {
        console.warn(format('WARN', message), meta ?? '');
    },
    error: (message: string, error?: unknown) => {
        console.error(format('ERROR', message));
        if (error instanceof Error) {
            console.error(isProd ? error.message : error.stack);
        } else if (error !== undefined) {
            console.error(error);
        }
    },
    debug: (message: string, meta?: LogMeta) => {
        if (!isProd) {
            console.debug(format('DEBUG', message), meta ?? '');
        }
    },
};