import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags
} from 'discord.js';
import DbController, { IUser } from '../db/DbController.js';
import { UUID } from 'node:crypto';

async function unbanUserFromWhisperChannel(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const target = interaction.options
    .getString('target', true)
    .trim()
    .toLocaleLowerCase();
  let targetUser: [string, IUser];

  try {
    targetUser = await DbController.findUserFromUUID(target as UUID);
  } catch (err) {
    if (err instanceof Error && err.message === "This user doesn't exist.") {
      await interaction.editReply(`L'utilisateur ${target} n'existe pas.`);
      return;
    } else throw err;
  }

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
    await DbController.unbanUserFromChannel(
      userInteractionId,
      targetUser,
      groupName
    );
  } catch (err) {
    if (err instanceof Error) {
      switch (err.message) {
        case 'Only the owner can unban someone from their own channel.':
          return await interaction.editReply(
            'Seulement le propriétaire de ce canal peut débannir un utilisateur.'
          );
        case 'User is not banned.':
          return await interaction.editReply("L'utilisateur n'est banni.");
        default:
          throw err;
      }
    }
  }

  await interaction.editReply(`L'utilisateur ${target} a été débanni.`);
}

export default unbanUserFromWhisperChannel;
