import { Attachment, AttachmentBuilder } from 'discord.js';

interface MyFile {
  attachment: Attachment | AttachmentBuilder;
  contentType: string;
  fileName: string;
  fileUrl?: string;
}

export { MyFile };
