export interface StepSet {
  id: string;
  name: string;
  /** The day someone last compared the words with the sources, as YYYY-MM-DD. */
  checked: string;
  /** 'maker': the browser's own maker says so. 'reported': only others do. */
  confirmedBy: 'maker' | 'reported';
  /** What the sources do not say, or how they were read. */
  unconfirmed?: string;
  /** Where and when someone did every tap. A set without it has only been read. */
  followed?: string;
  sources: string[];
  html: string;
}
export const SETS: StepSet[];
export interface StepsOptions {
  /** The words of an install button for the page's own app. Leave it out on a page that is not an app. */
  button?: string;
  /** The start of a link, such as `mailto:help@example.com?subject=`. A subject, encoded, is added to its end. */
  wrong?: string;
}
export function stepsHtml(options?: StepsOptions): string;
