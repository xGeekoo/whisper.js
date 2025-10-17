import {
  CacheType,
  ChatInputCommandInteraction,
  MessageFlags
} from 'discord.js';
import DbController, { IUser } from '../db/DbController.js';
import { UUID } from 'node:crypto';

async function muteUserFromWhisperChannel(
  interaction: ChatInputCommandInteraction<CacheType>
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const time = interaction.options.getString('time', true);
  let timeMs: number;

  switch (time) {
    case '10m':
      timeMs = 600_000;
      break;
    case '1h':
      timeMs = 3_600_000;
      break;
    case '1d':
      timeMs = 86_400_000;
      break;
    default:
      throw new Error('Invalid mute time.');
  }

  const expireAt = Date.now() + timeMs;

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
    await DbController.timeoutUserFromChannel(
      userInteractionId,
      targetUser,
      groupName,
      expireAt
    );
  } catch (err) {
    if (err instanceof Error) {
      switch (err.message) {
        case 'Only the owner can timeout someone from his own channel.':
          return await interaction.editReply(
            'Seulement le propriétaire de ce canal peut mute un utilisateur.'
          );
        case 'User is already in timeout.':
          return await interaction.editReply(
            `L'utilisateur est déjà mute jusqu'à <t:${Math.trunc(expireAt / 1000)}:f>.`
          );
        case "You can't mute yourself.":
          return await interaction.editReply(
            'Vous ne pouvez pas vous mettre en sourdine.'
          );
        default:
          throw err;
      }
    }
  }

  await interaction.editReply(
    `L'utilisateur ${target} a été mute jusqu'à <t:${Math.trunc(expireAt / 1000)}:f>.`
  );
}

export default muteUserFromWhisperChannel;
