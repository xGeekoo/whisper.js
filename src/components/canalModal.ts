import {
  ActionRowBuilder,
  ModalActionRowComponentBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} from 'discord.js';

const usernameInput = new TextInputBuilder()
  .setCustomId('username')
  .setLabel('Pseudonyme')
  .setStyle(TextInputStyle.Short)
  .setMinLength(3)
  .setMaxLength(15)
  .setRequired(true);

const groupNameInput = new TextInputBuilder()
  .setCustomId('groupName')
  .setLabel('Nom du groupe')
  .setStyle(TextInputStyle.Short)
  .setMinLength(3)
  .setMaxLength(30)
  .setRequired(true);

const usernameActionRow =
  new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
    usernameInput
  );
const groupNameActionRow =
  new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
    groupNameInput
  );

function joinCanalModal(interactionId: string) {
  return new ModalBuilder()
    .setCustomId(`joinCanal-${interactionId}`)
    .setTitle('Rejoindre un canal')
    .setComponents(usernameActionRow, groupNameActionRow);
}

function createCanalModal(interactionId: string) {
  return new ModalBuilder()
    .setCustomId(`createCanal-${interactionId}`)
    .setTitle('Créer un canal')
    .setComponents(usernameActionRow, groupNameActionRow);
}

export { joinCanalModal, createCanalModal };
