import path from 'node:path';
import fs from 'node:fs/promises';
import {
  AttachmentBuilder,
  CacheType,
  ChatInputCommandInteraction,
  ComponentType,
  MessageFlags
} from 'discord.js';
import mime from 'mime';
import DbController from '../db/DbController.js';
import whisperMessageContainer from '../components/whisperMessageContainer.js';
import Cryptography from '../utilities/Cryptography.js';
import { MyFile } from '../types/customTypes.js';

async function getPreviousWhisperMessage(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  const response = await interaction.deferReply({
    flags: MessageFlags.Ephemeral,
    withResponse: true
  });

  const userInteractionId = interaction.user.id;
  const groupName = interaction.options
    .getString('canal', true)
    .trim()
    .toLocaleLowerCase();
  const userChannels = await DbController.getUserChannels(userInteractionId);

  if (!userChannels.includes(groupName)) {
    return await interaction.editReply('Vous ne faite pas partie de ce canal.');
  }

  const messages = await DbController.getMessagesFromChannel(groupName);
  const maxIndex = messages.length - 1;
  let currentIndex = 0;

  if (maxIndex < 0) {
    return await interaction.editReply(
      `L'historique de ${groupName} est vide.`
    );
  }

  async function generateContainer() {
    const message = await DbController.decryptMessageObject(
      messages[currentIndex]!
    );

    const decryptFiles = await Promise.all(
      message.filesName.map(async fileName => {
        const filePath = path.join(
          import.meta.dirname,
          '..',
          'files',
          fileName
        );
        const encryptFile = await fs.readFile(filePath);
        return [fileName, Cryptography.decryptFile(encryptFile)] as const;
      })
    );

    const files = decryptFiles.map(([fileName, fileContent]): MyFile => {
      return {
        attachment: new AttachmentBuilder(fileContent).setName(fileName),
        contentType: mime.getType(fileName) || 'application/octet-stream',
        fileName: fileName
      };
    });

    const container = whisperMessageContainer({
      groupName: message.groupName,
      username: message.username,
      message: message.decryptMessageContent,
      uuid: message.uuid,
      files: files,
      isPreviousBtnDisable: currentIndex === 0,
      isNextBtnDisable: currentIndex === maxIndex
    });

    return [container, files] as const;
  }

  const [[container, btns], files] = await generateContainer();

  await interaction.editReply({
    components: [container, btns],
    flags: MessageFlags.IsComponentsV2,
    files: files.map(file => file.attachment)
  });

  const collector = response.resource?.message?.createMessageComponentCollector(
    { componentType: ComponentType.Button, time: 300_000 }
  );
  if (!collector) throw new Error('Creating collector failed.');

  collector.on('collect', async i => {
    try {
      const { customId } = i;
      if (customId === 'previous') currentIndex--;
      else currentIndex++;

      const [[container, btns], files] = await generateContainer();

      await i.update({
        components: [container, btns],
        flags: MessageFlags.IsComponentsV2,
        files: files.map(file => file.attachment)
      });
    } catch (err) {
      console.error(err);
    }
  });

  collector.on('end', () =>
    interaction.deleteReply().catch(err => console.log(err))
  );
}

export default getPreviousWhisperMessage;
