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
    image {
      id
      height
      imageType
      url
      width
      createdAt
      updatedAt
      mediaImagesId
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
    image {
      id
      height
      imageType
      url
      width
      createdAt
      updatedAt
      mediaImagesId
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
    image {
      id
      height
      imageType
      url
      width
      createdAt
      updatedAt
      mediaImagesId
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
      owner
      createdAt
      updatedAt
      commentLikesId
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
    mediaId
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
      owner
      createdAt
      updatedAt
      commentLikesId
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
    mediaId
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
      owner
      createdAt
      updatedAt
      commentLikesId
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
    mediaId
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
    createdAt
    updatedAt
    mediaImagesId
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
    createdAt
    updatedAt
    mediaImagesId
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
    createdAt
    updatedAt
    mediaImagesId
    shareImagesId
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteImageSubscriptionVariables,
  APITypes.OnDeleteImageSubscription
>;
export const onCreateMedia = /* GraphQL */ `subscription OnCreateMedia(
  $filter: ModelSubscriptionMediaFilterInput
  $owner: String
) {
  onCreateMedia(filter: $filter, owner: $owner) {
    id
    mediaType
    slugId
    title
    description
    category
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
    childRelationships {
      id
      createdAt
      updatedAt
      __typename
    }
    parentRelationships {
      id
      createdAt
      updatedAt
      __typename
    }
    likes {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    mediaRelationshipsMediasId
    mediaShareContentId
    mediaChildRelationshipsId
    mediaParentRelationshipsId
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateMediaSubscriptionVariables,
  APITypes.OnCreateMediaSubscription
>;
export const onUpdateMedia = /* GraphQL */ `subscription OnUpdateMedia(
  $filter: ModelSubscriptionMediaFilterInput
  $owner: String
) {
  onUpdateMedia(filter: $filter, owner: $owner) {
    id
    mediaType
    slugId
    title
    description
    category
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
    childRelationships {
      id
      createdAt
      updatedAt
      __typename
    }
    parentRelationships {
      id
      createdAt
      updatedAt
      __typename
    }
    likes {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    mediaRelationshipsMediasId
    mediaShareContentId
    mediaChildRelationshipsId
    mediaParentRelationshipsId
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateMediaSubscriptionVariables,
  APITypes.OnUpdateMediaSubscription
>;
export const onDeleteMedia = /* GraphQL */ `subscription OnDeleteMedia(
  $filter: ModelSubscriptionMediaFilterInput
  $owner: String
) {
  onDeleteMedia(filter: $filter, owner: $owner) {
    id
    mediaType
    slugId
    title
    description
    category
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
    childRelationships {
      id
      createdAt
      updatedAt
      __typename
    }
    parentRelationships {
      id
      createdAt
      updatedAt
      __typename
    }
    likes {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    mediaRelationshipsMediasId
    mediaShareContentId
    mediaChildRelationshipsId
    mediaParentRelationshipsId
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteMediaSubscriptionVariables,
  APITypes.OnDeleteMediaSubscription
>;
export const onCreateShare = /* GraphQL */ `subscription OnCreateShare($filter: ModelSubscriptionShareFilterInput) {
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
export const onCreateContentTag = /* GraphQL */ `subscription OnCreateContentTag(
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
export const onCreateMediaRelationships = /* GraphQL */ `subscription OnCreateMediaRelationships(
  $filter: ModelSubscriptionMediaRelationshipsFilterInput
) {
  onCreateMediaRelationships(filter: $filter) {
    medias {
      nextToken
      __typename
    }
    id
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateMediaRelationshipsSubscriptionVariables,
  APITypes.OnCreateMediaRelationshipsSubscription
>;
export const onUpdateMediaRelationships = /* GraphQL */ `subscription OnUpdateMediaRelationships(
  $filter: ModelSubscriptionMediaRelationshipsFilterInput
) {
  onUpdateMediaRelationships(filter: $filter) {
    medias {
      nextToken
      __typename
    }
    id
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateMediaRelationshipsSubscriptionVariables,
  APITypes.OnUpdateMediaRelationshipsSubscription
>;
export const onDeleteMediaRelationships = /* GraphQL */ `subscription OnDeleteMediaRelationships(
  $filter: ModelSubscriptionMediaRelationshipsFilterInput
) {
  onDeleteMediaRelationships(filter: $filter) {
    medias {
      nextToken
      __typename
    }
    id
    createdAt
    updatedAt
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteMediaRelationshipsSubscriptionVariables,
  APITypes.OnDeleteMediaRelationshipsSubscription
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
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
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
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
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
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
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
export const onCreateAsset = /* GraphQL */ `subscription OnCreateAsset($filter: ModelSubscriptionAssetFilterInput) {
  onCreateAsset(filter: $filter) {
    locator
    title
    assetType
    mediaId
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
    mediaId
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
    mediaId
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
export const onCreateRecentPlayed = /* GraphQL */ `subscription OnCreateRecentPlayed(
  $filter: ModelSubscriptionRecentPlayedFilterInput
  $owner: String
) {
  onCreateRecentPlayed(filter: $filter, owner: $owner) {
    owner
    lastPlayedDate
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    playbackPercentage
    createdAt
    updatedAt
    recentPlayedMediaId
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateRecentPlayedSubscriptionVariables,
  APITypes.OnCreateRecentPlayedSubscription
>;
export const onUpdateRecentPlayed = /* GraphQL */ `subscription OnUpdateRecentPlayed(
  $filter: ModelSubscriptionRecentPlayedFilterInput
  $owner: String
) {
  onUpdateRecentPlayed(filter: $filter, owner: $owner) {
    owner
    lastPlayedDate
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    playbackPercentage
    createdAt
    updatedAt
    recentPlayedMediaId
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateRecentPlayedSubscriptionVariables,
  APITypes.OnUpdateRecentPlayedSubscription
>;
export const onDeleteRecentPlayed = /* GraphQL */ `subscription OnDeleteRecentPlayed(
  $filter: ModelSubscriptionRecentPlayedFilterInput
  $owner: String
) {
  onDeleteRecentPlayed(filter: $filter, owner: $owner) {
    owner
    lastPlayedDate
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    playbackPercentage
    createdAt
    updatedAt
    recentPlayedMediaId
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteRecentPlayedSubscriptionVariables,
  APITypes.OnDeleteRecentPlayedSubscription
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
    likes {
      nextToken
      __typename
    }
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
    likes {
      nextToken
      __typename
    }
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
    likes {
      nextToken
      __typename
    }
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
    mediaId
    contentTagId
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    contentTag {
      id
      name
      createdAt
      updatedAt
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
    mediaId
    contentTagId
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    contentTag {
      id
      name
      createdAt
      updatedAt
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
    mediaId
    contentTagId
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    contentTag {
      id
      name
      createdAt
      updatedAt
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
export const onCreateMediaLikes = /* GraphQL */ `subscription OnCreateMediaLikes(
  $filter: ModelSubscriptionMediaLikesFilterInput
  $owner: String
) {
  onCreateMediaLikes(filter: $filter, owner: $owner) {
    id
    mediaId
    userProfileId
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    userProfile {
      id
      displayName
      profilePic
      owner
      createdAt
      updatedAt
      commentLikesId
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateMediaLikesSubscriptionVariables,
  APITypes.OnCreateMediaLikesSubscription
>;
export const onUpdateMediaLikes = /* GraphQL */ `subscription OnUpdateMediaLikes(
  $filter: ModelSubscriptionMediaLikesFilterInput
  $owner: String
) {
  onUpdateMediaLikes(filter: $filter, owner: $owner) {
    id
    mediaId
    userProfileId
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    userProfile {
      id
      displayName
      profilePic
      owner
      createdAt
      updatedAt
      commentLikesId
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateMediaLikesSubscriptionVariables,
  APITypes.OnUpdateMediaLikesSubscription
>;
export const onDeleteMediaLikes = /* GraphQL */ `subscription OnDeleteMediaLikes(
  $filter: ModelSubscriptionMediaLikesFilterInput
  $owner: String
) {
  onDeleteMediaLikes(filter: $filter, owner: $owner) {
    id
    mediaId
    userProfileId
    media {
      id
      mediaType
      slugId
      title
      description
      category
      duration
      publishAt
      subtitle
      validUntil
      mediaVisibility
      createdAt
      updatedAt
      mediaRelationshipsMediasId
      mediaShareContentId
      mediaChildRelationshipsId
      mediaParentRelationshipsId
      owner
      __typename
    }
    userProfile {
      id
      displayName
      profilePic
      owner
      createdAt
      updatedAt
      commentLikesId
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteMediaLikesSubscriptionVariables,
  APITypes.OnDeleteMediaLikesSubscription
>;
