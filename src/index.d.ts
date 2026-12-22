export interface StepSet {
  id: string;
  name: string;
  /** The day someone last compared the words with the sources, as YYYY-MM-DD. */
  checked: string;
  /** 'maker': the browser's own maker says so. 'reported': only others do. */
  confirmedBy: 'maker' | 'reported';
  sources: string[];
  html: string;
}
export const SETS: StepSet[];
export function stepsHtml(options?: { button?: string; wrong?: string }): string;
