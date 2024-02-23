/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const createNote = /* GraphQL */ `
  mutation CreateNote(
    $input: CreateNoteInput!
    $condition: ModelNoteConditionInput
  ) {
    createNote(input: $input, condition: $condition) {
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
export const updateNote = /* GraphQL */ `
  mutation UpdateNote(
    $input: UpdateNoteInput!
    $condition: ModelNoteConditionInput
  ) {
    updateNote(input: $input, condition: $condition) {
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
export const deleteNote = /* GraphQL */ `
  mutation DeleteNote(
    $input: DeleteNoteInput!
    $condition: ModelNoteConditionInput
  ) {
    deleteNote(input: $input, condition: $condition) {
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
export const createAsset = /* GraphQL */ `
  mutation CreateAsset(
    $input: CreateAssetInput!
    $condition: ModelAssetConditionInput
  ) {
    createAsset(input: $input, condition: $condition) {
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
export const updateAsset = /* GraphQL */ `
  mutation UpdateAsset(
    $input: UpdateAssetInput!
    $condition: ModelAssetConditionInput
  ) {
    updateAsset(input: $input, condition: $condition) {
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
export const deleteAsset = /* GraphQL */ `
  mutation DeleteAsset(
    $input: DeleteAssetInput!
    $condition: ModelAssetConditionInput
  ) {
    deleteAsset(input: $input, condition: $condition) {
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
export const createComment = /* GraphQL */ `
  mutation CreateComment(
    $input: CreateCommentInput!
    $condition: ModelCommentConditionInput
  ) {
    createComment(input: $input, condition: $condition) {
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
export const updateComment = /* GraphQL */ `
  mutation UpdateComment(
    $input: UpdateCommentInput!
    $condition: ModelCommentConditionInput
  ) {
    updateComment(input: $input, condition: $condition) {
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
export const deleteComment = /* GraphQL */ `
  mutation DeleteComment(
    $input: DeleteCommentInput!
    $condition: ModelCommentConditionInput
  ) {
    deleteComment(input: $input, condition: $condition) {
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
export const createUserProfile = /* GraphQL */ `
  mutation CreateUserProfile(
    $input: CreateUserProfileInput!
    $condition: ModelUserProfileConditionInput
  ) {
    createUserProfile(input: $input, condition: $condition) {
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
export const updateUserProfile = /* GraphQL */ `
  mutation UpdateUserProfile(
    $input: UpdateUserProfileInput!
    $condition: ModelUserProfileConditionInput
  ) {
    updateUserProfile(input: $input, condition: $condition) {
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
export const deleteUserProfile = /* GraphQL */ `
  mutation DeleteUserProfile(
    $input: DeleteUserProfileInput!
    $condition: ModelUserProfileConditionInput
  ) {
    deleteUserProfile(input: $input, condition: $condition) {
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
export const createImage = /* GraphQL */ `
  mutation CreateImage(
    $input: CreateImageInput!
    $condition: ModelImageConditionInput
  ) {
    createImage(input: $input, condition: $condition) {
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
export const updateImage = /* GraphQL */ `
  mutation UpdateImage(
    $input: UpdateImageInput!
    $condition: ModelImageConditionInput
  ) {
    updateImage(input: $input, condition: $condition) {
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
export const deleteImage = /* GraphQL */ `
  mutation DeleteImage(
    $input: DeleteImageInput!
    $condition: ModelImageConditionInput
  ) {
    deleteImage(input: $input, condition: $condition) {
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
export const createShare = /* GraphQL */ `
  mutation CreateShare(
    $input: CreateShareInput!
    $condition: ModelShareConditionInput
  ) {
    createShare(input: $input, condition: $condition) {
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
export const updateShare = /* GraphQL */ `
  mutation UpdateShare(
    $input: UpdateShareInput!
    $condition: ModelShareConditionInput
  ) {
    updateShare(input: $input, condition: $condition) {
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
export const deleteShare = /* GraphQL */ `
  mutation DeleteShare(
    $input: DeleteShareInput!
    $condition: ModelShareConditionInput
  ) {
    deleteShare(input: $input, condition: $condition) {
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
export const createContentTag = /* GraphQL */ `
  mutation CreateContentTag(
    $input: CreateContentTagInput!
    $condition: ModelContentTagConditionInput
  ) {
    createContentTag(input: $input, condition: $condition) {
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
export const updateContentTag = /* GraphQL */ `
  mutation UpdateContentTag(
    $input: UpdateContentTagInput!
    $condition: ModelContentTagConditionInput
  ) {
    updateContentTag(input: $input, condition: $condition) {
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
export const deleteContentTag = /* GraphQL */ `
  mutation DeleteContentTag(
    $input: DeleteContentTagInput!
    $condition: ModelContentTagConditionInput
  ) {
    deleteContentTag(input: $input, condition: $condition) {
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
export const createMedia = /* GraphQL */ `
  mutation CreateMedia(
    $input: CreateMediaInput!
    $condition: ModelMediaConditionInput
  ) {
    createMedia(input: $input, condition: $condition) {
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
export const updateMedia = /* GraphQL */ `
  mutation UpdateMedia(
    $input: UpdateMediaInput!
    $condition: ModelMediaConditionInput
  ) {
    updateMedia(input: $input, condition: $condition) {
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
export const deleteMedia = /* GraphQL */ `
  mutation DeleteMedia(
    $input: DeleteMediaInput!
    $condition: ModelMediaConditionInput
  ) {
    deleteMedia(input: $input, condition: $condition) {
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
export const createMediaContentTag = /* GraphQL */ `
  mutation CreateMediaContentTag(
    $input: CreateMediaContentTagInput!
    $condition: ModelMediaContentTagConditionInput
  ) {
    createMediaContentTag(input: $input, condition: $condition) {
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
export const updateMediaContentTag = /* GraphQL */ `
  mutation UpdateMediaContentTag(
    $input: UpdateMediaContentTagInput!
    $condition: ModelMediaContentTagConditionInput
  ) {
    updateMediaContentTag(input: $input, condition: $condition) {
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
export const deleteMediaContentTag = /* GraphQL */ `
  mutation DeleteMediaContentTag(
    $input: DeleteMediaContentTagInput!
    $condition: ModelMediaContentTagConditionInput
  ) {
    deleteMediaContentTag(input: $input, condition: $condition) {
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
