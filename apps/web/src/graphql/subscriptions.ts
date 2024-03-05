/* tslint:disable */
/* eslint-disable */
// this is an auto generated file. This will be overwritten

import * as APITypes from "../API";
type GeneratedSubscription<InputType, OutputType> = string & {
  __generatedSubscriptionInput: InputType;
  __generatedSubscriptionOutput: OutputType;
};

export const onCreateCarouselCard = /* GraphQL */ `subscription OnCreateCarouselCard(
  $filter: ModelSubscriptionCarouselCardFilterInput
) {
  onCreateCarouselCard(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnCreateCarouselCardSubscriptionVariables,
  APITypes.OnCreateCarouselCardSubscription
>;
export const onUpdateCarouselCard = /* GraphQL */ `subscription OnUpdateCarouselCard(
  $filter: ModelSubscriptionCarouselCardFilterInput
) {
  onUpdateCarouselCard(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnUpdateCarouselCardSubscriptionVariables,
  APITypes.OnUpdateCarouselCardSubscription
>;
export const onDeleteCarouselCard = /* GraphQL */ `subscription OnDeleteCarouselCard(
  $filter: ModelSubscriptionCarouselCardFilterInput
) {
  onDeleteCarouselCard(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnDeleteCarouselCardSubscriptionVariables,
  APITypes.OnDeleteCarouselCardSubscription
>;
export const onCreateComment = /* GraphQL */ `subscription OnCreateComment(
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
` as GeneratedSubscription<
  APITypes.OnCreateCommentSubscriptionVariables,
  APITypes.OnCreateCommentSubscription
>;
export const onUpdateComment = /* GraphQL */ `subscription OnUpdateComment(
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
` as GeneratedSubscription<
  APITypes.OnUpdateCommentSubscriptionVariables,
  APITypes.OnUpdateCommentSubscription
>;
export const onDeleteComment = /* GraphQL */ `subscription OnDeleteComment(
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
` as GeneratedSubscription<
  APITypes.OnDeleteCommentSubscriptionVariables,
  APITypes.OnDeleteCommentSubscription
>;
export const onCreateImage = /* GraphQL */ `subscription OnCreateImage($filter: ModelSubscriptionImageFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnCreateImageSubscriptionVariables,
  APITypes.OnCreateImageSubscription
>;
export const onUpdateImage = /* GraphQL */ `subscription OnUpdateImage($filter: ModelSubscriptionImageFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnUpdateImageSubscriptionVariables,
  APITypes.OnUpdateImageSubscription
>;
export const onDeleteImage = /* GraphQL */ `subscription OnDeleteImage($filter: ModelSubscriptionImageFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnDeleteImageSubscriptionVariables,
  APITypes.OnDeleteImageSubscription
>;
export const onCreateShare = /* GraphQL */ `subscription OnCreateShare($filter: ModelSubscriptionShareFilterInput) {
  onCreateShare(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnCreateShareSubscriptionVariables,
  APITypes.OnCreateShareSubscription
>;
export const onUpdateShare = /* GraphQL */ `subscription OnUpdateShare($filter: ModelSubscriptionShareFilterInput) {
  onUpdateShare(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnUpdateShareSubscriptionVariables,
  APITypes.OnUpdateShareSubscription
>;
export const onDeleteShare = /* GraphQL */ `subscription OnDeleteShare($filter: ModelSubscriptionShareFilterInput) {
  onDeleteShare(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnDeleteShareSubscriptionVariables,
  APITypes.OnDeleteShareSubscription
>;
export const onCreateAsset = /* GraphQL */ `subscription OnCreateAsset($filter: ModelSubscriptionAssetFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnCreateAssetSubscriptionVariables,
  APITypes.OnCreateAssetSubscription
>;
export const onUpdateAsset = /* GraphQL */ `subscription OnUpdateAsset($filter: ModelSubscriptionAssetFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnUpdateAssetSubscriptionVariables,
  APITypes.OnUpdateAssetSubscription
>;
export const onDeleteAsset = /* GraphQL */ `subscription OnDeleteAsset($filter: ModelSubscriptionAssetFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnDeleteAssetSubscriptionVariables,
  APITypes.OnDeleteAssetSubscription
>;
export const onCreateContentTag = /* GraphQL */ `subscription OnCreateContentTag(
  $filter: ModelSubscriptionContentTagFilterInput
) {
  onCreateContentTag(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnCreateContentTagSubscriptionVariables,
  APITypes.OnCreateContentTagSubscription
>;
export const onUpdateContentTag = /* GraphQL */ `subscription OnUpdateContentTag(
  $filter: ModelSubscriptionContentTagFilterInput
) {
  onUpdateContentTag(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnUpdateContentTagSubscriptionVariables,
  APITypes.OnUpdateContentTagSubscription
>;
export const onDeleteContentTag = /* GraphQL */ `subscription OnDeleteContentTag(
  $filter: ModelSubscriptionContentTagFilterInput
) {
  onDeleteContentTag(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnDeleteContentTagSubscriptionVariables,
  APITypes.OnDeleteContentTagSubscription
>;
export const onCreateMedia = /* GraphQL */ `subscription OnCreateMedia($filter: ModelSubscriptionMediaFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnCreateMediaSubscriptionVariables,
  APITypes.OnCreateMediaSubscription
>;
export const onUpdateMedia = /* GraphQL */ `subscription OnUpdateMedia($filter: ModelSubscriptionMediaFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnUpdateMediaSubscriptionVariables,
  APITypes.OnUpdateMediaSubscription
>;
export const onDeleteMedia = /* GraphQL */ `subscription OnDeleteMedia($filter: ModelSubscriptionMediaFilterInput) {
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
` as GeneratedSubscription<
  APITypes.OnDeleteMediaSubscriptionVariables,
  APITypes.OnDeleteMediaSubscription
>;
export const onCreateNote = /* GraphQL */ `subscription OnCreateNote(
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
` as GeneratedSubscription<
  APITypes.OnCreateNoteSubscriptionVariables,
  APITypes.OnCreateNoteSubscription
>;
export const onUpdateNote = /* GraphQL */ `subscription OnUpdateNote(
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
` as GeneratedSubscription<
  APITypes.OnUpdateNoteSubscriptionVariables,
  APITypes.OnUpdateNoteSubscription
>;
export const onDeleteNote = /* GraphQL */ `subscription OnDeleteNote(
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
` as GeneratedSubscription<
  APITypes.OnDeleteNoteSubscriptionVariables,
  APITypes.OnDeleteNoteSubscription
>;
export const onCreateUserProfile = /* GraphQL */ `subscription OnCreateUserProfile(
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
    owner
    createdAt
    updatedAt
    commentLikesId
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateUserProfileSubscriptionVariables,
  APITypes.OnCreateUserProfileSubscription
>;
export const onUpdateUserProfile = /* GraphQL */ `subscription OnUpdateUserProfile(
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
    owner
    createdAt
    updatedAt
    commentLikesId
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateUserProfileSubscriptionVariables,
  APITypes.OnUpdateUserProfileSubscription
>;
export const onDeleteUserProfile = /* GraphQL */ `subscription OnDeleteUserProfile(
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
    owner
    createdAt
    updatedAt
    commentLikesId
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteUserProfileSubscriptionVariables,
  APITypes.OnDeleteUserProfileSubscription
>;
export const onCreateMediaContentTag = /* GraphQL */ `subscription OnCreateMediaContentTag(
  $filter: ModelSubscriptionMediaContentTagFilterInput
) {
  onCreateMediaContentTag(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnCreateMediaContentTagSubscriptionVariables,
  APITypes.OnCreateMediaContentTagSubscription
>;
export const onUpdateMediaContentTag = /* GraphQL */ `subscription OnUpdateMediaContentTag(
  $filter: ModelSubscriptionMediaContentTagFilterInput
) {
  onUpdateMediaContentTag(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnUpdateMediaContentTagSubscriptionVariables,
  APITypes.OnUpdateMediaContentTagSubscription
>;
export const onDeleteMediaContentTag = /* GraphQL */ `subscription OnDeleteMediaContentTag(
  $filter: ModelSubscriptionMediaContentTagFilterInput
) {
  onDeleteMediaContentTag(filter: $filter) {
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
` as GeneratedSubscription<
  APITypes.OnDeleteMediaContentTagSubscriptionVariables,
  APITypes.OnDeleteMediaContentTagSubscription
>;
