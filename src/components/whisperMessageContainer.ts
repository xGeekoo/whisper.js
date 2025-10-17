import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MediaGalleryItemBuilder,
  SeparatorSpacingSize
} from 'discord.js';
import { UUID } from 'crypto';
import escapeMD from '../utilities/escapeMD.js';
import { MyFile } from '../types/customTypes.js';

function whisperMessageContainer(options: {
  groupName: string;
  username: string;
  uuid: UUID;
  message: string;
  files: MyFile[];
  isPreviousBtnDisable?: boolean;
  isNextBtnDisable?: boolean;
}) {
  let {
    groupName,
    username,
    uuid,
    message,
    files,
    isPreviousBtnDisable = false,
    isNextBtnDisable = false
  } = options;

  groupName = escapeMD(groupName).toUpperCase();
  username = escapeMD(username);

  const container = new ContainerBuilder()
    .addTextDisplayComponents(textDisplay =>
      textDisplay.setContent(`# ${groupName}`)
    )
    .addSeparatorComponents(separator =>
      separator.setDivider(true).setSpacing(SeparatorSpacingSize.Large)
    )
    .addTextDisplayComponents(textDisplay =>
      textDisplay.setContent(
        `## Info utilisateur:\n* **Pseudonyme**: ${username}\n* **UUID**: ||${uuid}||`
      )
    )
    .addSeparatorComponents(separator =>
      separator.setDivider(true).setSpacing(SeparatorSpacingSize.Large)
    )
    .addTextDisplayComponents(textDisplay =>
      textDisplay.setContent(`## Message:\n${message}`)
    );

  const images = files.filter(
    file =>
      file.contentType?.startsWith('image') ||
      file.contentType?.startsWith('video')
  );
  const otherFiles = files.filter(
    file =>
      !file.contentType?.startsWith('image') &&
      !file.contentType?.startsWith('video')
  );

  if (images.length !== 0) {
    container
      .addSeparatorComponents(seperator =>
        seperator.setDivider(true).setSpacing(SeparatorSpacingSize.Large)
      )
      .addTextDisplayComponents(textDisplay =>
        textDisplay.setContent(`## Média:`)
      );

    const items = images.map(image => {
      return function (mediaGalleryItem: MediaGalleryItemBuilder) {
        return mediaGalleryItem.setURL(`attachment://${image.fileName}`);
      };
    });

    container.addMediaGalleryComponents(mediaGallery =>
      mediaGallery.addItems(...items)
    );
  }

  if (otherFiles.length !== 0) {
    container
      .addSeparatorComponents(seperator =>
        seperator.setDivider(true).setSpacing(SeparatorSpacingSize.Large)
      )
      .addTextDisplayComponents(textDisplay =>
        textDisplay.setContent(`## Fichier:`)
      );

    for (const otherFile of otherFiles) {
      container.addFileComponents(file =>
        file.setURL(`attachment://${otherFile.fileName}`)
      );
    }
  }

  container
    .addSeparatorComponents(separator =>
      separator.setDivider(true).setSpacing(SeparatorSpacingSize.Large)
    )
    .addTextDisplayComponents(textDiplay =>
      textDiplay.setContent(
        '**© _Geekoo_** — Ce module a été créé par **Geekoo**. Mention requise.'
      )
    );

  const previousBtn = new ButtonBuilder()
    .setCustomId('previous')
    .setEmoji('⏮️')
    .setStyle(ButtonStyle.Secondary)
    .setDisabled(isPreviousBtnDisable);
  const nextBtn = new ButtonBuilder()
    .setCustomId('next')
    .setEmoji('⏭️')
    .setStyle(ButtonStyle.Secondary)
    .setDisabled(isNextBtnDisable);

  const actionRowBtns = new ActionRowBuilder<ButtonBuilder>().addComponents(
    previousBtn,
    nextBtn
  );

  return [container, actionRowBtns] as const;
}

export default whisperMessageContainer;
