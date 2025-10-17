import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags
} from 'discord.js';
import DbController from '../db/DbController.js';
import escapeMD from '../utilities/escapeMD.js';

async function changeWhisperUsername(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const userInteractionId = interaction.user.id;
  const groupName = interaction.options
    .getString('canal', true)
    .trim()
    .toLocaleLowerCase();
  const newUsername = interaction.options.getString('username', true).trim();
  const userChannels = await DbController.getUserChannels(userInteractionId);

  if (!userChannels.includes(groupName)) {
    return await interaction.editReply('Vous ne faite pas partie de ce canal.');
  }

  await Promise.all([
    DbController.setUsername(userInteractionId, groupName, newUsername),
    interaction.editReply(
      `Votre nouveau pseudo dans le groupe (${escapeMD(groupName)}) est (${escapeMD(newUsername)}).`
    )
  ]);
}

export default changeWhisperUsername;
