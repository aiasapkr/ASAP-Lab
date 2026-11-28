import type { ThemeColors } from 'claude-code'
export function makeColors(definition: { label: string; [k: string]: unknown }): { theme: ThemeColors; problems: string[] }
