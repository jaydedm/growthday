/* tslint:disable */
/* eslint-disable */
// this is an auto generated file. This will be overwritten

import * as APITypes from "../API";
type GeneratedMutation<InputType, OutputType> = string & {
  __generatedMutationInput: InputType;
  __generatedMutationOutput: OutputType;
};

export const createCarouselCard = /* GraphQL */ `mutation CreateCarouselCard(
  $input: CreateCarouselCardInput!
  $condition: ModelCarouselCardConditionInput
) {
  createCarouselCard(input: $input, condition: $condition) {
    id
    type
    title
    order
    description
    Image {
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
    createdAt
    updatedAt
    carouselCardImageId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.CreateCarouselCardMutationVariables,
  APITypes.CreateCarouselCardMutation
>;
export const updateCarouselCard = /* GraphQL */ `mutation UpdateCarouselCard(
  $input: UpdateCarouselCardInput!
  $condition: ModelCarouselCardConditionInput
) {
  updateCarouselCard(input: $input, condition: $condition) {
    id
    type
    title
    order
    description
    Image {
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
    createdAt
    updatedAt
    carouselCardImageId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.UpdateCarouselCardMutationVariables,
  APITypes.UpdateCarouselCardMutation
>;
export const deleteCarouselCard = /* GraphQL */ `mutation DeleteCarouselCard(
  $input: DeleteCarouselCardInput!
  $condition: ModelCarouselCardConditionInput
) {
  deleteCarouselCard(input: $input, condition: $condition) {
    id
    type
    title
    order
    description
    Image {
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
    createdAt
    updatedAt
    carouselCardImageId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.DeleteCarouselCardMutationVariables,
  APITypes.DeleteCarouselCardMutation
>;
export const createComment = /* GraphQL */ `mutation CreateComment(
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
      socialMediaLinks {
        twitter
        linkedin
        facebook
        __typename
      }
      owner
      createdAt
      updatedAt
      commentLikesId
      __typename
    }
    likes {
      items {
        id
        displayName
        profilePic
        owner
        createdAt
        updatedAt
        commentLikesId
        __typename
      }
      nextToken
      __typename
    }
    replies {
      items {
        id
        content
        authorID
        commentVisibility
        mediaID
        owner
        createdAt
        updatedAt
        commentRepliesId
        commentAuthorId
        __typename
      }
      nextToken
      __typename
    }
    commentVisibility
    mediaID
    owner
    createdAt
    updatedAt
    commentRepliesId
    commentAuthorId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.CreateCommentMutationVariables,
  APITypes.CreateCommentMutation
>;
export const updateComment = /* GraphQL */ `mutation UpdateComment(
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
      socialMediaLinks {
        twitter
        linkedin
        facebook
        __typename
      }
      owner
      createdAt
      updatedAt
      commentLikesId
      __typename
    }
    likes {
      items {
        id
        displayName
        profilePic
        owner
        createdAt
        updatedAt
        commentLikesId
        __typename
      }
      nextToken
      __typename
    }
    replies {
      items {
        id
        content
        authorID
        commentVisibility
        mediaID
        owner
        createdAt
        updatedAt
        commentRepliesId
        commentAuthorId
        __typename
      }
      nextToken
      __typename
    }
    commentVisibility
    mediaID
    owner
    createdAt
    updatedAt
    commentRepliesId
    commentAuthorId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.UpdateCommentMutationVariables,
  APITypes.UpdateCommentMutation
>;
export const deleteComment = /* GraphQL */ `mutation DeleteComment(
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
      socialMediaLinks {
        twitter
        linkedin
        facebook
        __typename
      }
      owner
      createdAt
      updatedAt
      commentLikesId
      __typename
    }
    likes {
      items {
        id
        displayName
        profilePic
        owner
        createdAt
        updatedAt
        commentLikesId
        __typename
      }
      nextToken
      __typename
    }
    replies {
      items {
        id
        content
        authorID
        commentVisibility
        mediaID
        owner
        createdAt
        updatedAt
        commentRepliesId
        commentAuthorId
        __typename
      }
      nextToken
      __typename
    }
    commentVisibility
    mediaID
    owner
    createdAt
    updatedAt
    commentRepliesId
    commentAuthorId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.DeleteCommentMutationVariables,
  APITypes.DeleteCommentMutation
>;
export const createImage = /* GraphQL */ `mutation CreateImage(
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
` as GeneratedMutation<
  APITypes.CreateImageMutationVariables,
  APITypes.CreateImageMutation
>;
export const updateImage = /* GraphQL */ `mutation UpdateImage(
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
` as GeneratedMutation<
  APITypes.UpdateImageMutationVariables,
  APITypes.UpdateImageMutation
>;
export const deleteImage = /* GraphQL */ `mutation DeleteImage(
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
` as GeneratedMutation<
  APITypes.DeleteImageMutationVariables,
  APITypes.DeleteImageMutation
>;
export const createShare = /* GraphQL */ `mutation CreateShare(
  $input: CreateShareInput!
  $condition: ModelShareConditionInput
) {
  createShare(input: $input, condition: $condition) {
    id
    title
    description
    images {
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.CreateShareMutationVariables,
  APITypes.CreateShareMutation
>;
export const updateShare = /* GraphQL */ `mutation UpdateShare(
  $input: UpdateShareInput!
  $condition: ModelShareConditionInput
) {
  updateShare(input: $input, condition: $condition) {
    id
    title
    description
    images {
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.UpdateShareMutationVariables,
  APITypes.UpdateShareMutation
>;
export const deleteShare = /* GraphQL */ `mutation DeleteShare(
  $input: DeleteShareInput!
  $condition: ModelShareConditionInput
) {
  deleteShare(input: $input, condition: $condition) {
    id
    title
    description
    images {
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.DeleteShareMutationVariables,
  APITypes.DeleteShareMutation
>;
export const createAsset = /* GraphQL */ `mutation CreateAsset(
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
` as GeneratedMutation<
  APITypes.CreateAssetMutationVariables,
  APITypes.CreateAssetMutation
>;
export const updateAsset = /* GraphQL */ `mutation UpdateAsset(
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
` as GeneratedMutation<
  APITypes.UpdateAssetMutationVariables,
  APITypes.UpdateAssetMutation
>;
export const deleteAsset = /* GraphQL */ `mutation DeleteAsset(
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
` as GeneratedMutation<
  APITypes.DeleteAssetMutationVariables,
  APITypes.DeleteAssetMutation
>;
export const createContentTag = /* GraphQL */ `mutation CreateContentTag(
  $input: CreateContentTagInput!
  $condition: ModelContentTagConditionInput
) {
  createContentTag(input: $input, condition: $condition) {
    id
    name
    medias {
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.CreateContentTagMutationVariables,
  APITypes.CreateContentTagMutation
>;
export const updateContentTag = /* GraphQL */ `mutation UpdateContentTag(
  $input: UpdateContentTagInput!
  $condition: ModelContentTagConditionInput
) {
  updateContentTag(input: $input, condition: $condition) {
    id
    name
    medias {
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.UpdateContentTagMutationVariables,
  APITypes.UpdateContentTagMutation
>;
export const deleteContentTag = /* GraphQL */ `mutation DeleteContentTag(
  $input: DeleteContentTagInput!
  $condition: ModelContentTagConditionInput
) {
  deleteContentTag(input: $input, condition: $condition) {
    id
    name
    medias {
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.DeleteContentTagMutationVariables,
  APITypes.DeleteContentTagMutation
>;
export const createMedia = /* GraphQL */ `mutation CreateMedia(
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
      images {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
    playbackContents {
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
    images {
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
    tags {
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
    comments {
      items {
        id
        content
        authorID
        commentVisibility
        mediaID
        owner
        createdAt
        updatedAt
        commentRepliesId
        commentAuthorId
        __typename
      }
      nextToken
      __typename
    }
    createdAt
    updatedAt
    mediaShareContentId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.CreateMediaMutationVariables,
  APITypes.CreateMediaMutation
>;
export const updateMedia = /* GraphQL */ `mutation UpdateMedia(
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
      images {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
    playbackContents {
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
    images {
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
    tags {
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
    comments {
      items {
        id
        content
        authorID
        commentVisibility
        mediaID
        owner
        createdAt
        updatedAt
        commentRepliesId
        commentAuthorId
        __typename
      }
      nextToken
      __typename
    }
    createdAt
    updatedAt
    mediaShareContentId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.UpdateMediaMutationVariables,
  APITypes.UpdateMediaMutation
>;
export const deleteMedia = /* GraphQL */ `mutation DeleteMedia(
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
      images {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
    playbackContents {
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
    images {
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
    tags {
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
    comments {
      items {
        id
        content
        authorID
        commentVisibility
        mediaID
        owner
        createdAt
        updatedAt
        commentRepliesId
        commentAuthorId
        __typename
      }
      nextToken
      __typename
    }
    createdAt
    updatedAt
    mediaShareContentId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.DeleteMediaMutationVariables,
  APITypes.DeleteMediaMutation
>;
export const createNote = /* GraphQL */ `mutation CreateNote(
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
    owner
    createdAt
    updatedAt
    noteMediaId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.CreateNoteMutationVariables,
  APITypes.CreateNoteMutation
>;
export const updateNote = /* GraphQL */ `mutation UpdateNote(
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
    owner
    createdAt
    updatedAt
    noteMediaId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.UpdateNoteMutationVariables,
  APITypes.UpdateNoteMutation
>;
export const deleteNote = /* GraphQL */ `mutation DeleteNote(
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
    owner
    createdAt
    updatedAt
    noteMediaId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.DeleteNoteMutationVariables,
  APITypes.DeleteNoteMutation
>;
export const createUserProfile = /* GraphQL */ `mutation CreateUserProfile(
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
    owner
    createdAt
    updatedAt
    commentLikesId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.CreateUserProfileMutationVariables,
  APITypes.CreateUserProfileMutation
>;
export const updateUserProfile = /* GraphQL */ `mutation UpdateUserProfile(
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
    owner
    createdAt
    updatedAt
    commentLikesId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.UpdateUserProfileMutationVariables,
  APITypes.UpdateUserProfileMutation
>;
export const deleteUserProfile = /* GraphQL */ `mutation DeleteUserProfile(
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
    owner
    createdAt
    updatedAt
    commentLikesId
    __typename
  }
}
` as GeneratedMutation<
  APITypes.DeleteUserProfileMutationVariables,
  APITypes.DeleteUserProfileMutation
>;
export const createMediaContentTag = /* GraphQL */ `mutation CreateMediaContentTag(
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
      medias {
        nextToken
        __typename
      }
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.CreateMediaContentTagMutationVariables,
  APITypes.CreateMediaContentTagMutation
>;
export const updateMediaContentTag = /* GraphQL */ `mutation UpdateMediaContentTag(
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
      medias {
        nextToken
        __typename
      }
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.UpdateMediaContentTagMutationVariables,
  APITypes.UpdateMediaContentTagMutation
>;
export const deleteMediaContentTag = /* GraphQL */ `mutation DeleteMediaContentTag(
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
      medias {
        nextToken
        __typename
      }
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
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedMutation<
  APITypes.DeleteMediaContentTagMutationVariables,
  APITypes.DeleteMediaContentTagMutation
>;
