declare const process: { env: Record<string, string | undefined> };

/** 쓰고 있는 장만 살필 때: BOOK=em/1 npx vitest run src/book */
const only = process.env.BOOK;
export const chosen = (path: string) => !only || `${path}/`.startsWith(`${only}/`);
