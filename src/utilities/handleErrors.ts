import {
  AutocompleteInteraction,
  ButtonInteraction,
  CacheType,
  ChatInputCommandInteraction,
  Message,
  MessageFlags,
  OmitPartialGroupDMChannel
} from 'discord.js';

async function handleErrors(
  error: unknown,
  interaction:
    | ChatInputCommandInteraction<CacheType>
    | ButtonInteraction<CacheType>
    | OmitPartialGroupDMChannel<Message<boolean>>
    | AutocompleteInteraction<CacheType>
) {
  const errMsg = "Une erreur s'est produite.";
  console.error(error);

  if (
    interaction instanceof ChatInputCommandInteraction ||
    interaction instanceof ButtonInteraction
  ) {
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({
        content: errMsg,
        flags: MessageFlags.Ephemeral
      });
    } else {
      await interaction.reply({
        content: errMsg,
        flags: MessageFlags.Ephemeral
      });
    }
  } else if (interaction instanceof Message) {
    const msg = await interaction.channel.send(errMsg);
    setTimeout(() => msg.delete().catch(err => console.error(err)), 15_000);
  }
}

export default handleErrors;
