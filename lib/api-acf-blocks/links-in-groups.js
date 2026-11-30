import {
  blockPrefix,
  blockSuffix,
} from '@lib/api-acf-blocks/_block-name-helper';

export const LinksInGroups = () => {
  return /* GraphQL */ `
    ... on ${blockPrefix}LinksInGroups${blockSuffix} {
      tagId
      fieldGroupName
      title
      titleTag
      titleTagStyle
      description
      groups {
        title
        titleTag
        titleTagStyle
        links {
          link {
            title
            url
            target
          }
        }
      }
      background {
        colorStop {
          color
          position
        }
      }
    }
  `;
};
