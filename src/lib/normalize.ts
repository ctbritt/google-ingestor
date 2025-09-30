import { htmlToMarkdown } from "html-to-markdown";
export function htmlToMd(html: string) {
  // Basic conversion; you can add custom rules later
  return htmlToMarkdown(html, {
    // optional config
  }).trim();
}