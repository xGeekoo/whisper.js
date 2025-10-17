import { escapeMarkdown } from 'discord.js';

const defaultOptions = {
  bold: true,
  bulletedList: true,
  codeBlock: true,
  codeBlockContent: true,
  escape: true,
  heading: true,
  inlineCode: true,
  inlineCodeContent: true,
  italic: true,
  maskedLink: true,
  numberedList: true,
  spoiler: true,
  strikethrough: true,
  underline: true
};

function escapeMD(text: string, options?: Partial<typeof defaultOptions>) {
  const opts = { ...defaultOptions, ...options };

  return escapeMarkdown(text, opts);
}

export default escapeMD;
