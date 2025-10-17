import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags
} from 'discord.js';
import DbController from '../db/DbController.js';
import WhisperEmitter from '../utilities/WhisperEmitter.js';
import escapeMD from '../utilities/escapeMD.js';

async function listenWhisperChannel(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const bool = interaction.options.getBoolean('on-off', true);
  const userInteractionId = interaction.user.id;
  const groupName = interaction.options
    .getString('canal', true)
    .trim()
    .toLocaleLowerCase();
  const userChannels = await DbController.getUserChannels(userInteractionId);

  if (!userChannels.includes(groupName)) {
    return await interaction.editReply('Vous ne faite pas partie de ce canal.');
  }

  if (bool) {
    await interaction.editReply(
      `Vous écoutez maintenant le canal (${escapeMD(groupName)}).`
    );

    WhisperEmitter.updateListener(userInteractionId, groupName, interaction);
  } else {
    await interaction.editReply(
      `Vous n'écoutez plus le canal (${escapeMD(groupName)}).`
    );
    WhisperEmitter.removeUserFromListener(userInteractionId, groupName);
  }
}

export default listenWhisperChannel;
