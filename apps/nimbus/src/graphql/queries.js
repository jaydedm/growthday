/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const getNote = /* GraphQL */ `
  query GetNote($id: ID!) {
    getNote(id: $id) {
      id
      content
      mediaTime
      Media {
        id
        mediaType
        slugId
        title
        parentId
        category
        description
        duration
        publishAt
        subtitle
        validUntil
        mediaVisibility
        createdAt
        updatedAt
        mediaShareContentId
        __typename
      }
      createdAt
      updatedAt
      noteMediaId
      owner
      __typename
    }
  }
`;
export const listNotes = /* GraphQL */ `
  query ListNotes(
    $filter: ModelNoteFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listNotes(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        content
        mediaTime
        createdAt
        updatedAt
        noteMediaId
        owner
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getAsset = /* GraphQL */ `
  query GetAsset($id: ID!) {
    getAsset(id: $id) {
      locator
      title
      assetType
      mediaID
      id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listAssets = /* GraphQL */ `
  query ListAssets(
    $filter: ModelAssetFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listAssets(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        locator
        title
        assetType
        mediaID
        id
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const assetsByMediaID = /* GraphQL */ `
  query AssetsByMediaID(
    $mediaID: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelAssetFilterInput
    $limit: Int
    $nextToken: String
  ) {
    assetsByMediaID(
      mediaID: $mediaID
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        locator
        title
        assetType
        mediaID
        id
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getComment = /* GraphQL */ `
  query GetComment($id: ID!) {
    getComment(id: $id) {
      id
      content
      authorID
      author {
        id
        displayName
        profilePic
        createdAt
        updatedAt
        commentLikesId
        owner
        __typename
      }
      likes {
        nextToken
        __typename
      }
      replies {
        nextToken
        __typename
      }
      commentVisibility
      mediaID
      createdAt
      updatedAt
      commentRepliesId
      commentAuthorId
      owner
      __typename
    }
  }
`;
export const listComments = /* GraphQL */ `
  query ListComments(
    $filter: ModelCommentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listComments(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        content
        authorID
        commentVisibility
        mediaID
        createdAt
        updatedAt
        commentRepliesId
        commentAuthorId
        owner
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const commentsByMediaID = /* GraphQL */ `
  query CommentsByMediaID(
    $mediaID: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelCommentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    commentsByMediaID(
      mediaID: $mediaID
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        content
        authorID
        commentVisibility
        mediaID
        createdAt
        updatedAt
        commentRepliesId
        commentAuthorId
        owner
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getUserProfile = /* GraphQL */ `
  query GetUserProfile($id: ID!) {
    getUserProfile(id: $id) {
      id
      displayName
      profilePic
      socialMediaLinks {
        twitter
        linkedin
        facebook
        __typename
      }
      createdAt
      updatedAt
      commentLikesId
      owner
      __typename
    }
  }
`;
export const listUserProfiles = /* GraphQL */ `
  query ListUserProfiles(
    $filter: ModelUserProfileFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listUserProfiles(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        displayName
        profilePic
        createdAt
        updatedAt
        commentLikesId
        owner
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getImage = /* GraphQL */ `
  query GetImage($id: ID!) {
    getImage(id: $id) {
      id
      height
      imageType
      url
      width
      mediaID
      createdAt
      updatedAt
      shareImagesId
      __typename
    }
  }
`;
export const listImages = /* GraphQL */ `
  query ListImages(
    $filter: ModelImageFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listImages(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        height
        imageType
        url
        width
        mediaID
        createdAt
        updatedAt
        shareImagesId
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const imagesByMediaID = /* GraphQL */ `
  query ImagesByMediaID(
    $mediaID: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelImageFilterInput
    $limit: Int
    $nextToken: String
  ) {
    imagesByMediaID(
      mediaID: $mediaID
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        height
        imageType
        url
        width
        mediaID
        createdAt
        updatedAt
        shareImagesId
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getShare = /* GraphQL */ `
  query GetShare($id: ID!) {
    getShare(id: $id) {
      id
      title
      description
      images {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listShares = /* GraphQL */ `
  query ListShares(
    $filter: ModelShareFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listShares(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        title
        description
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getContentTag = /* GraphQL */ `
  query GetContentTag($id: ID!) {
    getContentTag(id: $id) {
      id
      name
      medias {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listContentTags = /* GraphQL */ `
  query ListContentTags(
    $filter: ModelContentTagFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listContentTags(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        name
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getMedia = /* GraphQL */ `
  query GetMedia($id: ID!) {
    getMedia(id: $id) {
      id
      mediaType
      slugId
      title
      parentId
      category
      description
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      shareContent {
        id
        title
        description
        createdAt
        updatedAt
        __typename
      }
      playbackContents {
        nextToken
        __typename
      }
      images {
        nextToken
        __typename
      }
      tags {
        nextToken
        __typename
      }
      comments {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      mediaShareContentId
      __typename
    }
  }
`;
export const listMedia = /* GraphQL */ `
  query ListMedia(
    $filter: ModelMediaFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listMedia(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        mediaType
        slugId
        title
        parentId
        category
        description
        duration
        publishAt
        subtitle
        validUntil
        mediaVisibility
        createdAt
        updatedAt
        mediaShareContentId
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getMediaContentTag = /* GraphQL */ `
  query GetMediaContentTag($id: ID!) {
    getMediaContentTag(id: $id) {
      id
      contentTagId
      mediaId
      contentTag {
        id
        name
        createdAt
        updatedAt
        __typename
      }
      media {
        id
        mediaType
        slugId
        title
        parentId
        category
        description
        duration
        publishAt
        subtitle
        validUntil
        mediaVisibility
        createdAt
        updatedAt
        mediaShareContentId
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listMediaContentTags = /* GraphQL */ `
  query ListMediaContentTags(
    $filter: ModelMediaContentTagFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listMediaContentTags(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        contentTagId
        mediaId
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const mediaContentTagsByContentTagId = /* GraphQL */ `
  query MediaContentTagsByContentTagId(
    $contentTagId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelMediaContentTagFilterInput
    $limit: Int
    $nextToken: String
  ) {
    mediaContentTagsByContentTagId(
      contentTagId: $contentTagId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        contentTagId
        mediaId
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const mediaContentTagsByMediaId = /* GraphQL */ `
  query MediaContentTagsByMediaId(
    $mediaId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelMediaContentTagFilterInput
    $limit: Int
    $nextToken: String
  ) {
    mediaContentTagsByMediaId(
      mediaId: $mediaId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        contentTagId
        mediaId
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
