import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  SeparatorSpacingSize
} from 'discord.js';
import escapeMD from '../utilities/escapeMD.js';

function deleteCanalContainer(groupName: string) {
  const container = new ContainerBuilder()
    .addTextDisplayComponents(textDisplay =>
      textDisplay.setContent(
        '### ÊTES VOUS SUR DE VOULOIR SUPPRIMER CE CANAL ?'
      )
    )
    .addSeparatorComponents(separator =>
      separator.setDivider(true).setSpacing(SeparatorSpacingSize.Large)
    )
    .addTextDisplayComponents(textDisplay =>
      textDisplay.setContent(
        `*Cette action est irréversible et le canal ainsi que les éléments suivants du canal* **${escapeMD(groupName.toUpperCase())}** *seront effacés de la base de données de façon permanente:*\n* **Les messages**\n* **Les fichiers**\n* **Le pseudonyme de chaque utilisateurs**`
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

  return [container, actionRowBtns] as const;
}

const cancelBtn = new ButtonBuilder()
  .setCustomId('cancel')
  .setLabel('Annuler')
  .setStyle(ButtonStyle.Primary);
const deleteBtn = new ButtonBuilder()
  .setCustomId('delete')
  .setLabel('Supprimer')
  .setStyle(ButtonStyle.Danger);

const actionRowBtns = new ActionRowBuilder<ButtonBuilder>().setComponents(
  cancelBtn,
  deleteBtn
);

export default deleteCanalContainer;
