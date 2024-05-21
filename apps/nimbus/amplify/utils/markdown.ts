import { parse } from "marked";
import TurndownService from "turndown";

const turndownService = new TurndownService();

export function toMarkdown(content?: string | null) {
  const parsedHTML = parse(content || "") as string;
  return turndownService.turndown(parsedHTML);
}
