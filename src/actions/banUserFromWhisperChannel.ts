import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags
} from 'discord.js';
import DbController, { IUser } from '../db/DbController.js';
import { UUID } from 'node:crypto';
import WhisperEmitter from '../utilities/WhisperEmitter.js';
import Cryptography from '../utilities/Cryptography.js';

async function banUserFromWhisperChannel(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const target = interaction.options
    .getString('target', true)
    .trim()
    .toLocaleLowerCase();
  let targetUser: [string, IUser];
  let targetDscUserId: string;

  try {
    targetUser = await DbController.findUserFromUUID(target as UUID);
    targetDscUserId = Cryptography.decryptMessage(targetUser[1].dscUserId);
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
    await DbController.banUserFromChannel(
      userInteractionId,
      targetUser,
      groupName
    );
    WhisperEmitter.removeUserFromListener(targetDscUserId, groupName);
  } catch (err) {
    if (err instanceof Error) {
      switch (err.message) {
        case 'Only the owner can ban someone from his own channel.':
          return await interaction.editReply(
            'Seulement le propriétaire de ce canal peut bannir un utilisateur.'
          );
        case 'User is already banned.':
          return await interaction.editReply("L'utilisateur est déjà banni.");
        default:
          throw err;
      }
    }
  }

  await interaction.editReply(`L'utilisateur ${target} a été banni.`);
}

export default banUserFromWhisperChannel;
