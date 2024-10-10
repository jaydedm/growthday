import { Comment, CommentType, ModelSortDirection } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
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
  'isPinned'
] as const;

export const updateCommentsSelectionSet = [
  'id',
  'content',
  'author.publicProfileId',
  'author.displayName',
  'author.profileImage.*',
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
  'isPinned'
] as const;

export type CommentSelectionSetResponse = SelectionSet<
  Comment,
  typeof listCommentsSelectionSet
>;

export type CommentsPaginatedResponse = {
  comments: CommentSelectionSetResponse[];
  nextToken: string | null | undefined;
};

export type InfiniteCommentsPaginatedResponse =
  | InfiniteData<CommentsPaginatedResponse, string>
  | undefined;

export type ListCommentsInput = {
  parentId: Comment['parentId'];
  type: NonNullable<Comment['type']>;
};

export const ListCommentsQueryKey = (input: ListCommentsInput) => [
  'comments',
  'list',
  input
];

/**
 * Custom hook to list comments by parent ID with pagination support.
 * Top level comments have entity Id as their parent Id
 * It uses React Query's `useInfiniteQuery` to handle infinite scrolling and pagination.
 *
 * @param input - type of comment - reply/comment and parent ID for the comment
 */
export function useListComments(
  input: ListCommentsInput,
  loadFirstItem: Boolean = false
) {
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId();

  return useInfiniteQuery({
    initialPageParam: '',
    enabled: !!userId,
    queryKey: ListCommentsQueryKey(input),
    queryFn: async ({ pageParam }) => {
      const { type, parentId } = input;
      // Fetch comments from the GraphQL API using the provided parameters
      let paginationLimit =
        type === CommentType.COMMENT
          ? MAX_COMMENTS_PAGE_SIZE
          : MAX_COMMENT_REPLIES_PAGE_SIZE;

      if (loadFirstItem && pageParam === '') {
        paginationLimit = 1;
      }

      const response = await graphqlClient.models.Comment.listCommentByType(
        {
          type,
          parentIdCreatedAt: {
            beginsWith: { parentId, createdAt: '' }
          }
        },
        {
          nextToken: pageParam,
          limit: paginationLimit,
          selectionSet: listCommentsSelectionSet,
          sortDirection: ModelSortDirection.DESC
        }
      );

      if (response.errors?.length) {
        throw response.errors;
      }

      const result = {
        comments: response.data,
        nextToken: response.nextToken
      };
      return result;
    },
    select: (infiniteData) => {
      // Flatten the pages of comments into a single array and remove any undefined or null values
      return compact(
        infiniteData.pages.flatMap((page) => page.comments)
      ) as CommentSelectionSetResponse[];
    },
    getNextPageParam(lastPage) {
      return lastPage.nextToken;
    }
  });
}
