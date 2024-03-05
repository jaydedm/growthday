/* tslint:disable */
/* eslint-disable */
// this is an auto generated file. This will be overwritten

import * as APITypes from "../API";
type GeneratedQuery<InputType, OutputType> = string & {
  __generatedQueryInput: InputType;
  __generatedQueryOutput: OutputType;
};

export const getCarouselCard = /* GraphQL */ `query GetCarouselCard($type: CarouselCardType!, $order: Int!) {
  getCarouselCard(type: $type, order: $order) {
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
` as GeneratedQuery<
  APITypes.GetCarouselCardQueryVariables,
  APITypes.GetCarouselCardQuery
>;
export const listCarouselCards = /* GraphQL */ `query ListCarouselCards(
  $type: CarouselCardType
  $order: ModelIntKeyConditionInput
  $filter: ModelCarouselCardFilterInput
  $limit: Int
  $nextToken: String
  $sortDirection: ModelSortDirection
) {
  listCarouselCards(
    type: $type
    order: $order
    filter: $filter
    limit: $limit
    nextToken: $nextToken
    sortDirection: $sortDirection
  ) {
    items {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListCarouselCardsQueryVariables,
  APITypes.ListCarouselCardsQuery
>;
export const getComment = /* GraphQL */ `query GetComment($id: ID!) {
  getComment(id: $id) {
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
` as GeneratedQuery<
  APITypes.GetCommentQueryVariables,
  APITypes.GetCommentQuery
>;
export const listComments = /* GraphQL */ `query ListComments(
  $filter: ModelCommentFilterInput
  $limit: Int
  $nextToken: String
) {
  listComments(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
}
` as GeneratedQuery<
  APITypes.ListCommentsQueryVariables,
  APITypes.ListCommentsQuery
>;
export const commentsByMediaID = /* GraphQL */ `query CommentsByMediaID(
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
}
` as GeneratedQuery<
  APITypes.CommentsByMediaIDQueryVariables,
  APITypes.CommentsByMediaIDQuery
>;
export const getImage = /* GraphQL */ `query GetImage($id: ID!) {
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
` as GeneratedQuery<APITypes.GetImageQueryVariables, APITypes.GetImageQuery>;
export const listImages = /* GraphQL */ `query ListImages(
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
` as GeneratedQuery<
  APITypes.ListImagesQueryVariables,
  APITypes.ListImagesQuery
>;
export const imagesByMediaID = /* GraphQL */ `query ImagesByMediaID(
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
` as GeneratedQuery<
  APITypes.ImagesByMediaIDQueryVariables,
  APITypes.ImagesByMediaIDQuery
>;
export const getShare = /* GraphQL */ `query GetShare($id: ID!) {
  getShare(id: $id) {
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
` as GeneratedQuery<APITypes.GetShareQueryVariables, APITypes.GetShareQuery>;
export const listShares = /* GraphQL */ `query ListShares(
  $filter: ModelShareFilterInput
  $limit: Int
  $nextToken: String
) {
  listShares(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListSharesQueryVariables,
  APITypes.ListSharesQuery
>;
export const getAsset = /* GraphQL */ `query GetAsset($id: ID!) {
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
` as GeneratedQuery<APITypes.GetAssetQueryVariables, APITypes.GetAssetQuery>;
export const listAssets = /* GraphQL */ `query ListAssets(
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
` as GeneratedQuery<
  APITypes.ListAssetsQueryVariables,
  APITypes.ListAssetsQuery
>;
export const assetsByMediaID = /* GraphQL */ `query AssetsByMediaID(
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
` as GeneratedQuery<
  APITypes.AssetsByMediaIDQueryVariables,
  APITypes.AssetsByMediaIDQuery
>;
export const getContentTag = /* GraphQL */ `query GetContentTag($id: ID!) {
  getContentTag(id: $id) {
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
` as GeneratedQuery<
  APITypes.GetContentTagQueryVariables,
  APITypes.GetContentTagQuery
>;
export const listContentTags = /* GraphQL */ `query ListContentTags(
  $filter: ModelContentTagFilterInput
  $limit: Int
  $nextToken: String
) {
  listContentTags(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListContentTagsQueryVariables,
  APITypes.ListContentTagsQuery
>;
export const getMedia = /* GraphQL */ `query GetMedia($id: ID!) {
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
` as GeneratedQuery<APITypes.GetMediaQueryVariables, APITypes.GetMediaQuery>;
export const listMedia = /* GraphQL */ `query ListMedia(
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<APITypes.ListMediaQueryVariables, APITypes.ListMediaQuery>;
export const getNote = /* GraphQL */ `query GetNote($id: ID!) {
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
` as GeneratedQuery<APITypes.GetNoteQueryVariables, APITypes.GetNoteQuery>;
export const listNotes = /* GraphQL */ `query ListNotes(
  $filter: ModelNoteFilterInput
  $limit: Int
  $nextToken: String
) {
  listNotes(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
      owner
      createdAt
      updatedAt
      noteMediaId
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<APITypes.ListNotesQueryVariables, APITypes.ListNotesQuery>;
export const getUserProfile = /* GraphQL */ `query GetUserProfile($id: ID!) {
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
    owner
    createdAt
    updatedAt
    commentLikesId
    __typename
  }
}
` as GeneratedQuery<
  APITypes.GetUserProfileQueryVariables,
  APITypes.GetUserProfileQuery
>;
export const listUserProfiles = /* GraphQL */ `query ListUserProfiles(
  $filter: ModelUserProfileFilterInput
  $limit: Int
  $nextToken: String
) {
  listUserProfiles(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListUserProfilesQueryVariables,
  APITypes.ListUserProfilesQuery
>;
export const getMediaContentTag = /* GraphQL */ `query GetMediaContentTag($id: ID!) {
  getMediaContentTag(id: $id) {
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
` as GeneratedQuery<
  APITypes.GetMediaContentTagQueryVariables,
  APITypes.GetMediaContentTagQuery
>;
export const listMediaContentTags = /* GraphQL */ `query ListMediaContentTags(
  $filter: ModelMediaContentTagFilterInput
  $limit: Int
  $nextToken: String
) {
  listMediaContentTags(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListMediaContentTagsQueryVariables,
  APITypes.ListMediaContentTagsQuery
>;
export const mediaContentTagsByContentTagId = /* GraphQL */ `query MediaContentTagsByContentTagId(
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.MediaContentTagsByContentTagIdQueryVariables,
  APITypes.MediaContentTagsByContentTagIdQuery
>;
export const mediaContentTagsByMediaId = /* GraphQL */ `query MediaContentTagsByMediaId(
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.MediaContentTagsByMediaIdQueryVariables,
  APITypes.MediaContentTagsByMediaIdQuery
>;
