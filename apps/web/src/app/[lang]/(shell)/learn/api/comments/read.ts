import { CommentType, ModelSortDirection } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { Schema } from '@/schema';
import { authStore } from '@/stores/auth-store';
import { OverridePathToArray } from '@/types';
import { InfiniteData, useInfiniteQuery } from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/data';
import compact from 'lodash-es/compact';

const MAX_COMMENTS_PAGE_SIZE = 10;
const MAX_COMMENT_REPLIES_PAGE_SIZE = 3;

// Selection set for comments, defining the fields to be fetched
export const listCommentsSelectionSet = [
  'id',
  'content',
  'author.publicProfileId',
  'author.displayName',
  'author.profileImage.*',
  'images.*',
  'owner',
  'createdAt',
  'updatedAt',
  'threadId',
  'parentId',
  'parentType',
  'type',
  'likesCount',
  'commentsCount',
  'version',
  'visibility',
  'pinnedState'
] as const;

export type CommentSelectionSetResponse = OverridePathToArray<
  SelectionSet<Schema['Comment']['type'], typeof listCommentsSelectionSet>,
  'images'
>;

export type CommentsPaginatedResponse = {
  comments: CommentSelectionSetResponse[];
  nextToken: string | null | undefined;
};

export type InfiniteCommentsPaginatedResponse =
  | InfiniteData<CommentsPaginatedResponse, string>
  | undefined;

export type ListCommentsInput = {
  parentId: CommentSelectionSetResponse['parentId'];
  type: NonNullable<CommentSelectionSetResponse['type']>;
};

export const listCommentsQueryKey = (
  input: ListCommentsInput,
  limit?: number
) => ['comments', 'list', input, ...(limit ? [{ limit }] : [])] as const;

/**
 * Custom hook to list comments by parent ID with pagination support.
 * Top level comments have entity Id as their parent Id
 * It uses React Query's `useInfiniteQuery` to handle infinite scrolling and pagination.
 *
 * @param input - type of comment - reply/comment and parent ID for the comment
 * @param limit - number of comments to fetch
 */
export function useListComments(input: ListCommentsInput, limit?: number) {
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId();

  return useInfiniteQuery({
    initialPageParam: '',
    enabled: !!userId,
    queryKey: listCommentsQueryKey(input, limit),
    queryFn: async ({ pageParam }) => {
      const { type, parentId } = input;
      // Fetch comments from the GraphQL API using the provided parameters
      let paginationLimit =
        type === CommentType.COMMENT
          ? MAX_COMMENTS_PAGE_SIZE
          : MAX_COMMENT_REPLIES_PAGE_SIZE;

      if (limit && !pageParam) {
        paginationLimit = limit;
      }

      // const response = await graphqlClient.models.Comment.listCommentByType(
      //   {
      //     type,
      //     parentIdCreatedAt: {
      //       beginsWith: { parentId, createdAt: '' }
      //     }
      //   },
      //   {
      //     nextToken: pageParam,
      //     limit: paginationLimit,
      //     selectionSet: listCommentsSelectionSet,
      //     sortDirection: ModelSortDirection.DESC
      //   }
      // );

      // if (response.errors?.length) {
      //   throw response.errors;
      // }
      //
      // return {
      //   comments: compact(
      //     response.data
      //   ) as unknown as CommentSelectionSetResponse[],
      //   nextToken: response.nextToken
      // };

      return {
        comments: [] as CommentSelectionSetResponse[],
        nextToken: ''
      };
    },
    select: (infiniteData) => {
      // Flatten the pages of comments into a single array and remove any undefined or null values
      return infiniteData.pages.flatMap((page) => page.comments);
    },
    getNextPageParam(lastPage) {
      return lastPage.nextToken;
    }
  });
}
