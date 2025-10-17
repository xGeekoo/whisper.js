import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags
} from 'discord.js';
import DbController from '../db/DbController.js';
import WhisperEmitter from '../utilities/WhisperEmitter.js';
import escapeMD from '../utilities/escapeMD.js';

async function leaveWhisperChannel(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const userInteractionId = interaction.user.id;
  const groupName = interaction.options
    .getString('canal', true)
    .trim()
    .toLocaleLowerCase();
  const userChannels = await DbController.getUserChannels(userInteractionId);

  if (!userChannels.includes(groupName)) {
    return await interaction.editReply('Vous ne faite pas partie de ce canal.');
  }

  try {
    await DbController.removeUserFromChannel(userInteractionId, groupName);
    WhisperEmitter.removeUserFromListener(userInteractionId, groupName);
  } catch (err) {
    if (
      err instanceof Error &&
      err.message === 'The owner cannot remove himself from his own channel.'
    ) {
      return await interaction.editReply(
        'Vous ne pouvez pas quitter votre propre canal.'
      );
    } else {
      throw err;
    }
  }

  await interaction.editReply(
    `Vous avez quitté le canal ${escapeMD(groupName)}.`
  );
}

export default leaveWhisperChannel;
