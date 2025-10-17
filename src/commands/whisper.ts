import { InteractionContextType, SlashCommandBuilder } from 'discord.js';
import ChatCommand from '../utilities/ChatCommand.js';
import DbController from '../db/DbController.js';
import sendWhisperMessage from '../actions/sendWhisperMessage.js';
import listenWhisperChannel from '../actions/listenWhisperChannel.js';
import changeWhisperUsername from '../actions/changeWhisperUsername.js';
import showWhisperChannels from '../actions/showWhisperChannels.js';
import getPreviousWhisperMessage from '../actions/getPreviousWhisperMessages.js';
import leaveWhisperChannel from '../actions/leaveWhisperChannel.js';
import deleteWhisperChannel from '../actions/deleteWhisperChannel.js';
import muteUserFromWhisperChannel from '../actions/muteUserFromWhisperChannel.js';
import demuteUserFromWhisperChannel from '../actions/demuteUserFromWhisperChannel.js';
import banUserFromWhisperChannel from '../actions/banUserFromWhisperChannel.js';
import unbanUserFromWhisperChannel from '../actions/unbanUserFromWhisperChannel.js';
import sendWhisperContainer from '../actions/sendWhisperContainer.js';

const whisper = new ChatCommand(
  new SlashCommandBuilder()
    .setName('whisper')
    .setDescription('Intéragir avec le module whisper')
    .addSubcommand(subcommand =>
      subcommand.setName('show-embed').setDescription("Afficher l'embed")
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('send')
        .setDescription('Envoyer un message.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName('message')
            .setDescription('Le message que vous voulez envoyez.')
            .setRequired(true)
        )
        .addAttachmentOption(option =>
          option.setName('file1').setDescription('Ajouter un fichier.')
        )
        .addAttachmentOption(option =>
          option.setName('file2').setDescription('Ajouter un fichier.')
        )
        .addAttachmentOption(option =>
          option.setName('file3').setDescription('Ajouter un fichier.')
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('listen')
        .setDescription("Activer ou désactiver l'écoute d'un canal.")
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
        .addBooleanOption(option =>
          option
            .setName('on-off')
            .setDescription('Voulez vous écouter ce canal ?')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('change-username')
        .setDescription('Changer votre pseudonyme.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName('username')
            .setDescription('Votre nouveau pseudonyme.')
            .setMinLength(3)
            .setMaxLength(15)
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand.setName('list').setDescription('Afficher vos canaux.')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('previous-messages')
        .setDescription('Voir les anciens messages.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('leave')
        .setDescription('Quitter un canal.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('delete')
        .setDescription('Supprimer un canal.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('mute')
        .setDescription('Rendre muet un utilisateur.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName('target')
            .setDescription("L'identifiant de l'utilisateur")
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName('time')
            .setDescription('Le temps que vous désirez.')
            .addChoices(
              { name: '10 minutes', value: '10m' },
              { name: '1 heure', value: '1h' },
              { name: '1 jour', value: '1d' }
            )
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('demute')
        .setDescription('Laisser reparler un utilisateur.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName('target')
            .setDescription("L'identifiant de l'utilisateur")
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('ban')
        .setDescription('Bannir un utilisateur.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName('target')
            .setDescription("L'identifiant de l'utilisateur")
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('deban')
        .setDescription('Débannir un utilisateur.')
        .addStringOption(option =>
          option
            .setName('canal')
            .setDescription('Le nom du canal en question.')
            .setAutocomplete(true)
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName('target')
            .setDescription("L'identifiant de l'utilisateur")
            .setRequired(true)
        )
    )
    .setContexts(InteractionContextType.Guild),

  async interaction => {
    const subcommand = interaction.options.getSubcommand(true);

    if (subcommand === 'send') {
      await sendWhisperMessage(interaction);
    }

    if (subcommand === 'listen') {
      await listenWhisperChannel(interaction);
    }

    if (subcommand === 'change-username') {
      await changeWhisperUsername(interaction);
    }

    if (subcommand === 'list') {
      await showWhisperChannels(interaction);
    }

    if (subcommand === 'previous-messages') {
      await getPreviousWhisperMessage(interaction);
    }

    if (subcommand === 'leave') {
      await leaveWhisperChannel(interaction);
    }

    if (subcommand === 'delete') {
      await deleteWhisperChannel(interaction);
    }

    if (subcommand === 'mute') {
      await muteUserFromWhisperChannel(interaction);
    }

    if (subcommand === 'demute') {
      await demuteUserFromWhisperChannel(interaction);
    }

    if (subcommand === 'ban') {
      await banUserFromWhisperChannel(interaction);
    }

    if (subcommand === 'deban') {
      await unbanUserFromWhisperChannel(interaction);
    }

    if (subcommand === 'show-embed') {
      await sendWhisperContainer(interaction);
    }
  },

  async autocomplete => {
    const enterValue = autocomplete.options.getFocused();
    const channels = await DbController.getUserChannels(autocomplete.user.id);
    const filtered = channels.filter(channel => channel.startsWith(enterValue));
    await autocomplete.respond(
      filtered.map(channel => ({ name: channel, value: channel })).slice(0, 25)
    );
  }
);

export default whisper;
