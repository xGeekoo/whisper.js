import { Events } from 'discord.js';
import MyEvents from '../utilities/MyEvents.js';
import sendWhisperContainer from '../actions/sendWhisperContainer.js';
import handleErrors from '../utilities/handleErrors.js';

const messageCreate = new MyEvents(
  Events.MessageCreate,
  false,
  async message => {
    try {
      if (message.content === '0whisper') {
        await sendWhisperContainer(message);
      }
    } catch (err) {
      await handleErrors(err, message);
    }
  }
);

export default messageCreate;
