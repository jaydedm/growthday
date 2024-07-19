import { parse } from 'marked';

export function toHTML(content?: string | null) {
  return parse(content || '') as string;
}
