export interface VisualBaseProps { focus?: string[] }
export const isFocus = (focus: string[] | undefined, key: string) => !!focus?.includes(key);
