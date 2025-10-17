import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  SeparatorSpacingSize
} from 'discord.js';

const whisperContainer = new ContainerBuilder()
  .addTextDisplayComponents(textDisplay =>
    textDisplay.setContent(
      "## Whisper — Messagerie chiffrée\nWhisper est conçu pour ceux qui veulent discuter librement, sans surveillance et sans filtre.\n### * Chiffrement natif\nChaque message est automatiquement chiffré, même pour les admins. Personne ne voit ce que tu dis... sauf ton destinataire.\n### * Aucun nom, aucun traceur\nPas de pseudo obligatoire, pas d'historique sauvegardé. Tu peux entrer, parler, disparaître.\n### * Canaux éphémères\nLes salons se créent à la volée et s'autodétruisent après inactivité. Zéro archive. (Chaque message disparaît après 36 h.)"
    )
  )
  .addSeparatorComponents(separator =>
    separator.setDivider(true).setSpacing(SeparatorSpacingSize.Large)
  )
  .addTextDisplayComponents(textDiplay =>
    textDiplay.setContent(
      '**© _Geekoo_** — Ce module a été créé par **Geekoo**. Mention requise.'
    )
  );

const joinCanalBtn = new ButtonBuilder()
  .setCustomId('joinCanal')
  .setLabel('Rejoindre un canal')
  .setStyle(ButtonStyle.Secondary)
  .setEmoji('🔒');

const createCanalBtn = new ButtonBuilder()
  .setCustomId('createCanal')
  .setLabel('+ Créer un canal')
  .setStyle(ButtonStyle.Primary);

const whisperButtonsRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
  joinCanalBtn,
  createCanalBtn
);

export default whisperContainer;
export { whisperButtonsRow };
