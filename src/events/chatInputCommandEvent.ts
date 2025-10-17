import { Events } from 'discord.js';
import MyEvents from '../utilities/MyEvents.js';
import handleErrors from '../utilities/handleErrors.js';

const chatInputCommandEvent = new MyEvents(
  Events.InteractionCreate,
  false,
  async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);

    if (!command) {
      console.error(
        `No command matching ${interaction.commandName} was found.`
      );
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      await handleErrors(error, interaction);
    }
  }
);

export default chatInputCommandEvent;
