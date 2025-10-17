import { Events } from 'discord.js';
import MyEvents from '../utilities/MyEvents.js';
import handleErrors from '../utilities/handleErrors.js';

const autocomplete = new MyEvents(
  Events.InteractionCreate,
  false,
  async interaction => {
    if (!interaction.isAutocomplete()) return;
    const command = interaction.client.commands.get(interaction.commandName);

    if (!command) {
      console.error(
        `No command matching ${interaction.commandName} was found.`
      );
      return;
    }

    if (!command.autocomplete) {
      console.error(
        `No autocomplete matching ${interaction.commandName} was found.`
      );
      return;
    }

    try {
      await command.autocomplete(interaction);
    } catch (err) {
      handleErrors(err, interaction);
    }
  }
);

export default autocomplete;
