import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags
} from 'discord.js';
import DbController from '../db/DbController.js';
import escapeMD from '../utilities/escapeMD.js';

async function showWhisperChannels(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const userInteractionId = interaction.user.id;
  const channels = await DbController.getUserChannels(userInteractionId);

  const msg =
    channels.length === 0
      ? 'Vous avez aucun canal.'
      : `Vos canaux sont:\n${channels.map(channel => `* ${escapeMD(channel)}`).join('\n')}`;

  await interaction.editReply(msg);
}

export default showWhisperChannels;
