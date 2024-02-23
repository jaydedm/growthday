/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const onCreateNote = /* GraphQL */ `
  subscription OnCreateNote(
    $filter: ModelSubscriptionNoteFilterInput
    $owner: String
  ) {
    onCreateNote(filter: $filter, owner: $owner) {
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
export const onUpdateNote = /* GraphQL */ `
  subscription OnUpdateNote(
    $filter: ModelSubscriptionNoteFilterInput
    $owner: String
  ) {
    onUpdateNote(filter: $filter, owner: $owner) {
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
export const onDeleteNote = /* GraphQL */ `
  subscription OnDeleteNote(
    $filter: ModelSubscriptionNoteFilterInput
    $owner: String
  ) {
    onDeleteNote(filter: $filter, owner: $owner) {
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
export const onCreateAsset = /* GraphQL */ `
  subscription OnCreateAsset($filter: ModelSubscriptionAssetFilterInput) {
    onCreateAsset(filter: $filter) {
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
export const onUpdateAsset = /* GraphQL */ `
  subscription OnUpdateAsset($filter: ModelSubscriptionAssetFilterInput) {
    onUpdateAsset(filter: $filter) {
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
export const onDeleteAsset = /* GraphQL */ `
  subscription OnDeleteAsset($filter: ModelSubscriptionAssetFilterInput) {
    onDeleteAsset(filter: $filter) {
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
export const onCreateComment = /* GraphQL */ `
  subscription OnCreateComment(
    $filter: ModelSubscriptionCommentFilterInput
    $owner: String
  ) {
    onCreateComment(filter: $filter, owner: $owner) {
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
export const onUpdateComment = /* GraphQL */ `
  subscription OnUpdateComment(
    $filter: ModelSubscriptionCommentFilterInput
    $owner: String
  ) {
    onUpdateComment(filter: $filter, owner: $owner) {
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
export const onDeleteComment = /* GraphQL */ `
  subscription OnDeleteComment(
    $filter: ModelSubscriptionCommentFilterInput
    $owner: String
  ) {
    onDeleteComment(filter: $filter, owner: $owner) {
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
export const onCreateUserProfile = /* GraphQL */ `
  subscription OnCreateUserProfile(
    $filter: ModelSubscriptionUserProfileFilterInput
    $owner: String
  ) {
    onCreateUserProfile(filter: $filter, owner: $owner) {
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
export const onUpdateUserProfile = /* GraphQL */ `
  subscription OnUpdateUserProfile(
    $filter: ModelSubscriptionUserProfileFilterInput
    $owner: String
  ) {
    onUpdateUserProfile(filter: $filter, owner: $owner) {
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
export const onDeleteUserProfile = /* GraphQL */ `
  subscription OnDeleteUserProfile(
    $filter: ModelSubscriptionUserProfileFilterInput
    $owner: String
  ) {
    onDeleteUserProfile(filter: $filter, owner: $owner) {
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
export const onCreateImage = /* GraphQL */ `
  subscription OnCreateImage($filter: ModelSubscriptionImageFilterInput) {
    onCreateImage(filter: $filter) {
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
export const onUpdateImage = /* GraphQL */ `
  subscription OnUpdateImage($filter: ModelSubscriptionImageFilterInput) {
    onUpdateImage(filter: $filter) {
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
export const onDeleteImage = /* GraphQL */ `
  subscription OnDeleteImage($filter: ModelSubscriptionImageFilterInput) {
    onDeleteImage(filter: $filter) {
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
export const onCreateShare = /* GraphQL */ `
  subscription OnCreateShare($filter: ModelSubscriptionShareFilterInput) {
    onCreateShare(filter: $filter) {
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
export const onUpdateShare = /* GraphQL */ `
  subscription OnUpdateShare($filter: ModelSubscriptionShareFilterInput) {
    onUpdateShare(filter: $filter) {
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
export const onDeleteShare = /* GraphQL */ `
  subscription OnDeleteShare($filter: ModelSubscriptionShareFilterInput) {
    onDeleteShare(filter: $filter) {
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
export const onCreateContentTag = /* GraphQL */ `
  subscription OnCreateContentTag(
    $filter: ModelSubscriptionContentTagFilterInput
  ) {
    onCreateContentTag(filter: $filter) {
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
export const onUpdateContentTag = /* GraphQL */ `
  subscription OnUpdateContentTag(
    $filter: ModelSubscriptionContentTagFilterInput
  ) {
    onUpdateContentTag(filter: $filter) {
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
export const onDeleteContentTag = /* GraphQL */ `
  subscription OnDeleteContentTag(
    $filter: ModelSubscriptionContentTagFilterInput
  ) {
    onDeleteContentTag(filter: $filter) {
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
export const onCreateMedia = /* GraphQL */ `
  subscription OnCreateMedia($filter: ModelSubscriptionMediaFilterInput) {
    onCreateMedia(filter: $filter) {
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
export const onUpdateMedia = /* GraphQL */ `
  subscription OnUpdateMedia($filter: ModelSubscriptionMediaFilterInput) {
    onUpdateMedia(filter: $filter) {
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
export const onDeleteMedia = /* GraphQL */ `
  subscription OnDeleteMedia($filter: ModelSubscriptionMediaFilterInput) {
    onDeleteMedia(filter: $filter) {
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
export const onCreateMediaContentTag = /* GraphQL */ `
  subscription OnCreateMediaContentTag(
    $filter: ModelSubscriptionMediaContentTagFilterInput
  ) {
    onCreateMediaContentTag(filter: $filter) {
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
export const onUpdateMediaContentTag = /* GraphQL */ `
  subscription OnUpdateMediaContentTag(
    $filter: ModelSubscriptionMediaContentTagFilterInput
  ) {
    onUpdateMediaContentTag(filter: $filter) {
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
export const onDeleteMediaContentTag = /* GraphQL */ `
  subscription OnDeleteMediaContentTag(
    $filter: ModelSubscriptionMediaContentTagFilterInput
  ) {
    onDeleteMediaContentTag(filter: $filter) {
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
