import {
  CacheType,
  Events,
  MessageFlags,
  ModalSubmitInteraction
} from 'discord.js';
import MyEvents from '../utilities/MyEvents.js';
import { joinCanalModal, createCanalModal } from '../components/canalModal.js';
import handleErrors from '../utilities/handleErrors.js';
import createWhisperChannel from '../actions/createWhisperChannel.js';
import joinWhisperChannel from '../actions/joinWhisperChannel.js';

const buttonEvent = new MyEvents(
  Events.InteractionCreate,
  false,
  async interaction => {
    if (!interaction.isButton()) return;

    const { customId } = interaction;

    const swJoinCanal = customId.startsWith('joinCanal');
    const swCreateCanal = customId.startsWith('createCanal');

    try {
      if (swJoinCanal || swCreateCanal) {
        await interaction.showModal(
          swJoinCanal
            ? joinCanalModal(interaction.id)
            : createCanalModal(interaction.id)
        );

        let modalInteraction: ModalSubmitInteraction<CacheType>;

        try {
          modalInteraction = await interaction.awaitModalSubmit({
            time: 120_000,
            filter: i =>
              i.customId === `joinCanal-${interaction.id}` ||
              i.customId === `createCanal-${interaction.id}`
          });
        } catch (err) {
          if (
            err instanceof Error &&
            err.message ===
              'Collector received no interactions before ending with reason: time'
          ) {
            return;
          } else {
            throw err;
          }
        }

        await modalInteraction.deferReply({ flags: MessageFlags.Ephemeral });

        const username = modalInteraction.fields
          .getTextInputValue('username')
          .trim();
        const groupName = modalInteraction.fields
          .getTextInputValue('groupName')
          .trim()
          .toLocaleLowerCase();

        if (swCreateCanal) {
          await createWhisperChannel({
            modalInteraction,
            username,
            groupName
          });
        } else {
          await joinWhisperChannel({ groupName, username, modalInteraction });
        }
      }
    } catch (error) {
      await handleErrors(error, interaction);
    }
  }
);

export default buttonEvent;
