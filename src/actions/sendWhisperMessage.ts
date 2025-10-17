import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags
} from 'discord.js';
import WhisperEmitter from '../utilities/WhisperEmitter.js';
import DbController from '../db/DbController.js';
import whisperMessageContainer from '../components/whisperMessageContainer.js';
import uploadFiles from '../utilities/uploadFiles.js';
import { MyFile } from '../types/customTypes.js';

async function sendWhisperMessage(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const userInteractionId = interaction.user.id;
  const groupName = interaction.options
    .getString('canal', true)
    .trim()
    .toLocaleLowerCase();
  const message = interaction.options.getString('message', true).trim();

  const userChannels = await DbController.getUserChannels(userInteractionId);

  if (!userChannels.includes(groupName)) {
    return await interaction.editReply('Vous ne faite pas partie de ce canal.');
  }

  const files: MyFile[] = [
    interaction.options.getAttachment('file1'),
    interaction.options.getAttachment('file2'),
    interaction.options.getAttachment('file3')
  ]
    .filter(file => file !== null)
    .map(file => {
      const fileName = `${crypto.randomUUID()}.${file.name.split('.').at(-1)}`;
      file.name = fileName;

      return {
        fileName: fileName,
        contentType: file.contentType || 'application/octet-stream',
        fileUrl: file.url,
        attachment: file
      };
    });

  const [username, [_, user]] = await Promise.all([
    DbController.getUsername(userInteractionId, groupName),
    DbController.findUser(userInteractionId)
  ]);

  if (!user) throw new Error(`The user ${userInteractionId} doesn't exist.`);
  const timeout = await DbController.hasTimeoutUser(
    userInteractionId,
    groupName
  );

  if (timeout) {
    await interaction.editReply(
      `Vous ne pouvez plus parler dans ce canal jusqu'à <t:${Math.trunc(timeout / 1000)}:f>.`
    );
    return;
  }

  WhisperEmitter.updateListener(userInteractionId, groupName, interaction);
  const listeners = WhisperEmitter.getGroupListeners(groupName);
  if (!listeners) throw new Error('Group listener empty.');

  const [container] = whisperMessageContainer({
    groupName,
    username,
    uuid: user.uuid,
    message,
    files
  });

  const sendMessagesPromises = Promise.all(
    [...listeners.values()].map(listener =>
      listener.followUp({
        components: [container],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
        files: files.map(file => file.attachment)
      })
    )
  );

  await Promise.all([
    uploadFiles(files),
    DbController.createMessage(userInteractionId, groupName, message, files),
    sendMessagesPromises
  ]);
}

export default sendWhisperMessage;
