import {
  blockPrefix,
  blockSuffix,
} from '@lib/api-acf-blocks/_block-name-helper';

export const VideoBackgroundHero = () => {
  return /* GraphQL */ `
    ... on ${blockPrefix}VideoBackgroundHero${blockSuffix} {
      tagId
      backgroundFile {
        node {
          mediaItemUrl
        }
      }
      description
      fieldGroupName
      title
      titleTag
      titleTagStyle
      link {
        title
        url
      }
    }
  `;
};
