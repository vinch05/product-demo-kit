import type {Short} from '../kit';

declare const require: {context: (dir: string, deep: boolean, filter: RegExp) => {(key: string): {short: Short}; keys: () => string[]}};

const files = require.context('./', true, /^\.\/(private\/)?(?!index\.ts$)[a-z0-9-]+\.ts$/);

export const SHORTS: Short[] = files.keys().map((key) => files(key).short);
