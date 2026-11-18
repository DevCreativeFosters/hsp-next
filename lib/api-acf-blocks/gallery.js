import {
  blockPrefix,
  blockSuffix,
} from '@lib/api-acf-blocks/_block-name-helper';

export const Gallery = () => {
  return /* GraphQL */ `
    ... on ${blockPrefix}Gallery${blockSuffix} {
      fieldGroupName
      title
      description
      images {
        nodes {
          altText
          sourceUrl
        }
      }
    }
  `;
};
