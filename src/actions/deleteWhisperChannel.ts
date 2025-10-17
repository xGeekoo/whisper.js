import {
  CacheType,
  ChatInputCommandInteraction,
  ComponentType,
  MessageFlags
} from 'discord.js';
import DbController from '../db/DbController.js';
import WhisperEmitter from '../utilities/WhisperEmitter.js';
import deleteCanalContainer from '../components/deleteCanalContainer.js';

async function deleteWhisperChannel(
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

  const [container, btns] = deleteCanalContainer(groupName);

  await interaction.editReply({
    flags: MessageFlags.IsComponentsV2,
    components: [container, btns]
  });

  try {
    const btnInteraction =
      await response.resource?.message?.awaitMessageComponent({
        componentType: ComponentType.Button,
        time: 120_000
      });
    if (!btnInteraction) throw new Error('Button interaction failed.');

    if (btnInteraction.customId !== 'delete') {
      return await btnInteraction.reply({
        content: 'La demande a bien été annulée.',
        flags: MessageFlags.Ephemeral
      });
    }
  } catch (err) {
    if (
      err instanceof Error &&
      err.message ===
        'Collector received no interactions before ending with reason: time'
    ) {
      return;
    } else throw err;
  } finally {
    await interaction.deleteReply();
  }

  try {
    await DbController.destroyChannel(userInteractionId, groupName);
    WhisperEmitter.removeAllUsersFromGroup(groupName);
  } catch (err) {
    if (
      err instanceof Error &&
      err.message === 'Only the owner can delete his own channel.'
    ) {
      return await interaction.followUp({
        content:
          'Seulement le propriétaire de ce canal peut supprimer ce canal.',
        flags: MessageFlags.Ephemeral
      });
    } else throw err;
  }

  await interaction.followUp({
    content: 'Le canal ainsi que tout sont contenu a été supprimés',
    flags: MessageFlags.Ephemeral
  });
}

export default deleteWhisperChannel;
