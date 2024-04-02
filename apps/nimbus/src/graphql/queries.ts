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
      commentVisibility
      mediaId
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
export const commentsByMediaId = /* GraphQL */ `query CommentsByMediaId(
  $mediaId: ID!
  $sortDirection: ModelSortDirection
  $filter: ModelCommentFilterInput
  $limit: Int
  $nextToken: String
) {
  commentsByMediaId(
    mediaId: $mediaId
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
      mediaId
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
  APITypes.CommentsByMediaIdQueryVariables,
  APITypes.CommentsByMediaIdQuery
>;
export const getImage = /* GraphQL */ `query GetImage($id: ID!) {
  getImage(id: $id) {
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
      createdAt
      updatedAt
      mediaImagesId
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
export const getMedia = /* GraphQL */ `query GetMedia($id: ID!) {
  getMedia(id: $id) {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<APITypes.ListMediaQueryVariables, APITypes.ListMediaQuery>;
export const mediaBySlugId = /* GraphQL */ `query MediaBySlugId(
  $slugId: String!
  $sortDirection: ModelSortDirection
  $filter: ModelMediaFilterInput
  $limit: Int
  $nextToken: String
) {
  mediaBySlugId(
    slugId: $slugId
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.MediaBySlugIdQueryVariables,
  APITypes.MediaBySlugIdQuery
>;
export const searchMedia = /* GraphQL */ `query SearchMedia(
  $filter: SearchableMediaFilterInput
  $sort: [SearchableMediaSortInput]
  $limit: Int
  $nextToken: String
  $from: Int
  $aggregates: [SearchableMediaAggregationInput]
) {
  searchMedia(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
    from: $from
    aggregates: $aggregates
  ) {
    items {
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
    nextToken
    total
    aggregateItems {
      name
      result {
        ... on SearchableAggregateScalarResult {
          value
        }
        ... on SearchableAggregateBucketResult {
          buckets {
            key
            doc_count
            __typename
          }
        }
      }
      __typename
    }
    __typename
  }
}
` as GeneratedQuery<
  APITypes.SearchMediaQueryVariables,
  APITypes.SearchMediaQuery
>;
export const getShare = /* GraphQL */ `query GetShare($id: ID!) {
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
export const getContentTag = /* GraphQL */ `query GetContentTag($id: ID!) {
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
export const getMediaRelationships = /* GraphQL */ `query GetMediaRelationships($id: ID!) {
  getMediaRelationships(id: $id) {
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
` as GeneratedQuery<
  APITypes.GetMediaRelationshipsQueryVariables,
  APITypes.GetMediaRelationshipsQuery
>;
export const listMediaRelationships = /* GraphQL */ `query ListMediaRelationships(
  $filter: ModelMediaRelationshipsFilterInput
  $limit: Int
  $nextToken: String
) {
  listMediaRelationships(
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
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
  APITypes.ListMediaRelationshipsQueryVariables,
  APITypes.ListMediaRelationshipsQuery
>;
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
export const getAsset = /* GraphQL */ `query GetAsset($id: ID!) {
  getAsset(id: $id) {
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
      mediaId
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
export const assetsByMediaId = /* GraphQL */ `query AssetsByMediaId(
  $mediaId: ID!
  $sortDirection: ModelSortDirection
  $filter: ModelAssetFilterInput
  $limit: Int
  $nextToken: String
) {
  assetsByMediaId(
    mediaId: $mediaId
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      locator
      title
      assetType
      mediaId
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
  APITypes.AssetsByMediaIdQueryVariables,
  APITypes.AssetsByMediaIdQuery
>;
export const getRecentPlayed = /* GraphQL */ `query GetRecentPlayed($owner: ID!, $lastPlayedDate: AWSDateTime!) {
  getRecentPlayed(owner: $owner, lastPlayedDate: $lastPlayedDate) {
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
` as GeneratedQuery<
  APITypes.GetRecentPlayedQueryVariables,
  APITypes.GetRecentPlayedQuery
>;
export const listRecentPlayeds = /* GraphQL */ `query ListRecentPlayeds(
  $owner: ID
  $lastPlayedDate: ModelStringKeyConditionInput
  $filter: ModelRecentPlayedFilterInput
  $limit: Int
  $nextToken: String
  $sortDirection: ModelSortDirection
) {
  listRecentPlayeds(
    owner: $owner
    lastPlayedDate: $lastPlayedDate
    filter: $filter
    limit: $limit
    nextToken: $nextToken
    sortDirection: $sortDirection
  ) {
    items {
      owner
      lastPlayedDate
      playbackPercentage
      createdAt
      updatedAt
      recentPlayedMediaId
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListRecentPlayedsQueryVariables,
  APITypes.ListRecentPlayedsQuery
>;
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
      mediaId
      contentTagId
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
      mediaId
      contentTagId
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
      mediaId
      contentTagId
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
export const getMediaLikes = /* GraphQL */ `query GetMediaLikes($id: ID!) {
  getMediaLikes(id: $id) {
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
` as GeneratedQuery<
  APITypes.GetMediaLikesQueryVariables,
  APITypes.GetMediaLikesQuery
>;
export const listMediaLikes = /* GraphQL */ `query ListMediaLikes(
  $filter: ModelMediaLikesFilterInput
  $limit: Int
  $nextToken: String
) {
  listMediaLikes(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
      id
      mediaId
      userProfileId
      createdAt
      updatedAt
      owner
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListMediaLikesQueryVariables,
  APITypes.ListMediaLikesQuery
>;
export const mediaLikesByMediaId = /* GraphQL */ `query MediaLikesByMediaId(
  $mediaId: ID!
  $sortDirection: ModelSortDirection
  $filter: ModelMediaLikesFilterInput
  $limit: Int
  $nextToken: String
) {
  mediaLikesByMediaId(
    mediaId: $mediaId
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      mediaId
      userProfileId
      createdAt
      updatedAt
      owner
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.MediaLikesByMediaIdQueryVariables,
  APITypes.MediaLikesByMediaIdQuery
>;
export const mediaLikesByUserProfileId = /* GraphQL */ `query MediaLikesByUserProfileId(
  $userProfileId: ID!
  $sortDirection: ModelSortDirection
  $filter: ModelMediaLikesFilterInput
  $limit: Int
  $nextToken: String
) {
  mediaLikesByUserProfileId(
    userProfileId: $userProfileId
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      mediaId
      userProfileId
      createdAt
      updatedAt
      owner
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.MediaLikesByUserProfileIdQueryVariables,
  APITypes.MediaLikesByUserProfileIdQuery
>;
