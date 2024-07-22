import { HomeMediaCard } from '@/app/[lang]/(shell)/components/home/home-media-card';
import type { EntityItem } from '@/api/entities/types';
import { act, render, screen, waitFor } from '@/jest/test-utils';
import { EditorProps } from '@/libs/editor/types';
import userEvent from '@testing-library/user-event';
import { QueryClient } from '@tanstack/react-query';
import { getQueryClient } from '@/utils/react-query-client';
import { authStore } from '@/stores/auth-store';
import { Editor } from '@tiptap/core';
import Chance from 'chance';
import { GraphQLError } from 'graphql';
import { User } from '@/types';
import { Session } from 'next-auth';
import { ReactNode } from 'react';
import {
  CommentType,
  ListCommentByTypeQueryVariables
} from '@/__generated__/API';
import { listCommentsSelectionSet } from '@/app/[lang]/(shell)/learn/api/comments/read';
import { commentCreateSubscription } from '@/app/[lang]/(shell)/learn/api/comments/graphql';

jest.mock('@aws-amplify/storage', () => ({
  getUrl: jest.fn()
}));

jest.mock('@rudderstack/analytics-js', () => ({
  RudderAnalytics: jest.fn().mockImplementation(() => ({
    load: jest.fn(),
    ready: jest.fn((cb) => cb())
  }))
}));

jest.mock('@/utils/amplify-utils-client', () => {
  const mockLikeCreate = jest.fn();
  const mockLikeDelete = jest.fn();
  const mockGetProof = jest.fn();
  const mockListLikes = jest.fn().mockResolvedValue({ data: [] });

  const mockListComments = jest.fn().mockResolvedValue({ data: [] });
  const mockCommentCreate = jest.fn();
  const mockCommentDelete = jest.fn();
  const mockCommentUpdate = jest.fn();

  const mockCommentCreateUnsubscribe = jest.fn();
  const mockCommentCreateSubscribe = jest
    .fn()
    .mockReturnValue({ unsubscribe: mockCommentCreateUnsubscribe });

  const mockCommentDeleteUnsubscribe = jest.fn();
  const mockCommentDeleteSubscribe = jest
    .fn()
    .mockReturnValue({ unsubscribe: mockCommentDeleteUnsubscribe });
  const mockCommentOnDelete = jest.fn().mockReturnValue({
    subscribe: mockCommentDeleteSubscribe
  });

  const mockCommentUpdateUnsubscribe = jest.fn();
  const mockCommentUpdateSubscribe = jest
    .fn()
    .mockReturnValue({ unsubscribe: mockCommentUpdateUnsubscribe });
  const mockCommentOnUpdate = jest.fn().mockReturnValue({
    subscribe: mockCommentUpdateSubscribe
  });

  const mockListCommentLikes = jest.fn().mockResolvedValue({ data: [] });
  const mockCommentLikeCreate = jest.fn();
  const mockCommentLikeDelete = jest.fn();
  const mockCommentLikeUpdate = jest.fn();

  const mockGraphql = jest.fn().mockReturnValue({
    subscribe: mockCommentCreateSubscribe
  });

  return {
    useGraphqlClient: () => ({
      graphql: mockGraphql,
      models: {
        EntityLike: {
          listEntityLikeByEntityIdAndUserProfileId: mockListLikes,
          create: mockLikeCreate,
          delete: mockLikeDelete
        },
        Comment: {
          create: mockCommentCreate,
          delete: mockCommentDelete,
          update: mockCommentUpdate,
          onDelete: mockCommentOnDelete,
          onUpdate: mockCommentOnUpdate,
          listCommentByType: mockListComments
        },
        CommentLike: {
          listCommentLikeByCommentIdAndUserProfileId: mockListCommentLikes,
          create: mockCommentLikeCreate,
          delete: mockCommentLikeDelete,
          update: mockCommentLikeUpdate
        },
        SocialProof: {
          get: mockGetProof
        }
      }
    })
  };
});

jest.mock('@/libs/editor', () => {
  return {
    Editor: ({ content, onChange, placeholder }: EditorProps) => (
      <input
        type="text"
        placeholder={placeholder as string}
        onChange={(e) => onChange?.(e.target.value, null as unknown as Editor)}
        value={content as string}
        data-testid={'rich-text-editor-input'}
      />
    )
  };
});

const entity = {
  slugId: 'test-entity-id',
  id: 'test-entity-id'
  // other entity properties
} as unknown as EntityItem;

const chance = new Chance();

const user = {
  sub: chance.guid()
} as User;

type RenderUIProps = {
  children?: ReactNode;
};

function createSessionFromUser(inputUser: User): Session {
  return { user: inputUser, idToken: '', accessToken: '', expires: '' };
}

async function renderUI({ children }: RenderUIProps = {}) {
  const result = render(
    <HomeMediaCard entity={entity}>{children}</HomeMediaCard>
  );

  await screen.findByTestId('rich-text-editor-input');
  return result;
}

describe('Home Media Card', () => {
  let queryClient: QueryClient;
  beforeEach(() => {
    authStore.set.session(createSessionFromUser(user));
    queryClient = getQueryClient();
  });

  afterEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  describe('Like', () => {
    it('should render children correctly', async () => {
      const children = <div data-testid="child">Child Content</div>;
      const { getByTestId } = await renderUI({ children });
      expect(getByTestId('child')).toBeInTheDocument();
    });

    it('should handle like and unlike correctly', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );
      const mockCreateEntityLike = useGraphqlClient().models.EntityLike
        .create as jest.Mock;
      const mockDeleteEntityLike = useGraphqlClient().models.EntityLike
        .delete as jest.Mock;
      const mockSocialProof = useGraphqlClient().models.SocialProof
        .get as jest.Mock;
      // Type checker warns about depth of type instantiation
      // @ts-ignore
      const mockListLikes = useGraphqlClient().models.EntityLike
        .listEntityLikeByEntityIdAndUserProfileId as jest.Mock;

      mockListLikes.mockResolvedValue({
        data: []
      });

      mockSocialProof.mockResolvedValue({
        data: null
      });

      mockCreateEntityLike.mockResolvedValue({
        data: {
          id: 'like-id',
          entityId: entity.slugId,
          userProfileId: 'user-id'
        }
      });

      mockDeleteEntityLike.mockResolvedValue({});

      const user = userEvent.setup();

      await renderUI();

      // Wait for all counts to be fetched
      await waitFor(() => {
        expect(queryClient.isFetching()).toBe(0);
      });

      const likeButton = screen.getByRole('tab', { name: 'Like' });
      expect(screen.getByText('0 Likes')).toBeInTheDocument();

      // Like the entity
      // Social proof is null in store at this point
      await user.click(likeButton);
      expect(screen.getByText('1 Like')).toBeInTheDocument();
      expect(likeButton).toHaveTextContent('Unlike');

      // unlike the entity
      // Social proof has like count = 1
      await user.click(likeButton);

      expect(screen.getByText('0 Likes')).toBeInTheDocument();
      expect(likeButton).toHaveTextContent('Like');

      // Like the entity again
      // Social proof has like count = 0
      await user.click(likeButton);
      expect(screen.getByText('1 Like')).toBeInTheDocument();
      expect(likeButton).toHaveTextContent('Unlike');
    });

    it('should rollback update for like error', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );
      const mockCreateEntityLike = useGraphqlClient().models.EntityLike
        .create as jest.Mock;
      const mockSocialProof = useGraphqlClient().models.SocialProof
        .get as jest.Mock;

      // @ts-ignore
      const mockListLikes = useGraphqlClient().models.EntityLike
        .listEntityLikeByEntityIdAndUserProfileId as jest.Mock;

      mockListLikes.mockResolvedValue({
        data: []
      });

      mockSocialProof.mockResolvedValue({
        data: null
      });

      mockCreateEntityLike.mockRejectedValue({
        errors: [new GraphQLError('Failed request')]
      });

      const user = userEvent.setup();

      await renderUI();

      await waitFor(() => {
        expect(queryClient.isFetching()).toBe(0);
      });

      const likeButton = screen.getByRole('tab', { name: 'Like' });
      expect(screen.getByText('0 Likes')).toBeInTheDocument();

      // Like the entity
      // Social proof is null in store at this point
      await user.click(likeButton);
      // Optimistic update
      expect(screen.getByText('0 Likes')).toBeInTheDocument();
    });

    it('should rollback update for unlike error', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );
      const mockDeleteLike = useGraphqlClient().models.EntityLike
        .delete as jest.Mock;
      const mockSocialProof = useGraphqlClient().models.SocialProof
        .get as jest.Mock;

      // @ts-ignore
      const mockListLikes = useGraphqlClient().models.EntityLike
        .listEntityLikeByEntityIdAndUserProfileId as jest.Mock;

      const entityLike = {
        id: 'like-id',
        entityId: entity.slugId,
        userProfileId: 'user-id'
      };

      mockListLikes.mockResolvedValue({
        data: [entityLike]
      });

      mockSocialProof.mockResolvedValue({
        data: {
          entityId: entityLike.entityId,
          likesCount: 1
        }
      });

      mockDeleteLike.mockRejectedValue({
        errors: [new GraphQLError('Failed')]
      });

      const user = userEvent.setup();

      await renderUI();

      await waitFor(() => {
        expect(queryClient.isFetching()).toBe(0);
      });

      const unlikeButton = screen.getByRole('tab', { name: 'Unlike' });
      expect(screen.getByText('1 Like')).toBeInTheDocument();

      // Like the entity
      // Social proof is null in store at this point
      await user.click(unlikeButton);
      // Optimistic update
      expect(screen.getByText('1 Like')).toBeInTheDocument();
    });
  });

  describe('Comment', () => {
    it('renders the correct avatar', async () => {
      // Mock data
      const entityId = 'test-entity-id';
      const mockComment = {
        id: 'new-avatar-comment-id',
        entityId,
        content: 'This is a test comment',
        parentId: entityId,
        likesCount: 0,
        author: {
          displayName: 'Test User',
          profileImage: {
            s3Key: 'test-image-key'
          }
        },
        createdAt: new Date().toISOString(),
        type: CommentType.COMMENT,
        owner: authStore.get.userId()
      };

      const mockImageUrl = 'https://example.com/test-image.jpg';

      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockComment]
            };
          } else {
            return { data: [] };
          }
        }
      );

      const { getUrl }: typeof import('@aws-amplify/storage') =
        jest.requireMock('@aws-amplify/storage');

      // Mock the getUrl function
      (getUrl as jest.Mock).mockResolvedValue({ url: { href: mockImageUrl } });

      await renderUI();

      // Wait for the avatar image to be rendered
      await waitFor(() => {
        expect(
          screen.getByRole('img', { name: 'Test User' })
        ).toBeInTheDocument();
      });

      // Check if the avatar has the correct src
      const avatarImage = screen.getByRole('img', { name: 'Test User' });
      expect(avatarImage).toHaveAttribute('src', mockImageUrl);
      expect(screen.getByText('Test User')).toBeVisible();

      mockListComments.mockResolvedValue({ data: [] });
    });

    it('should create comment', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';
      const mockComment = {
        id: 'new-comment-id',
        entityId,
        content: 'This is a test comment',
        parentId: entityId,
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        type: CommentType.COMMENT,
        owner: authStore.get.userId()
      };
      const mockCommentCreate = useGraphqlClient().models.Comment
        .create as jest.Mock;
      mockCommentCreate.mockResolvedValue({ data: mockComment });

      const mockSocialProof = useGraphqlClient().models.SocialProof
        .get as jest.Mock;

      mockSocialProof.mockResolvedValue({ data: null });

      const user = userEvent.setup();

      await renderUI();

      // Wait for social proof to fetch
      await waitFor(() => {
        expect(queryClient.isFetching()).toBe(0);
      });

      expect(
        screen.getByText('0 Comments', { exact: false })
      ).toBeInTheDocument();

      const editor = screen.getByTestId('rich-text-editor-input');
      await user.type(editor, mockComment.content);

      const submitButton = screen.getByRole('button', { name: 'Comment' });
      await user.click(submitButton);

      expect(await screen.findByText(mockComment.content)).toBeInTheDocument();
      expect(
        screen.getByText('1 Comment', { exact: false })
      ).toBeInTheDocument();

      expect(mockCommentCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.stringMatching(mockComment.content)
        }),
        expect.objectContaining({
          selectionSet: listCommentsSelectionSet
        })
      );
    });

    it('should handle create comment subscription', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';
      const mockComment = {
        id: 'new-comment-id',
        entityId,
        type: CommentType.COMMENT,
        content: 'This is a test comment',
        parentId: entityId,
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: 'other-user'
      };

      const mockCommentSubscribe = useGraphqlClient().graphql({
        query: commentCreateSubscription
      }).subscribe as jest.Mock;

      const mockSocialProof = useGraphqlClient().models.SocialProof
        .get as jest.Mock;

      mockSocialProof.mockResolvedValue({ data: null });

      await renderUI();

      await waitFor(() => {
        expect(queryClient.isFetching()).toBe(0);
      });

      expect(
        screen.getByText('0 Comments', { exact: false })
      ).toBeInTheDocument();

      const nextSubscription = mockCommentSubscribe.mock.calls.at(-1)?.at(0)
        ?.next as jest.Mock;

      act(() => {
        nextSubscription?.({ data: { onCreateComment: mockComment } });
      });

      expect(await screen.findByText(mockComment.content)).toBeInTheDocument();
      expect(
        screen.getByText('1 Comment', { exact: false })
      ).toBeInTheDocument();
    });

    it('should delete comment', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';

      const mockComment = {
        id: 'mock-comment-id',
        entityId,
        content: 'This is a test parent comment',
        likesCount: 0,
        parentId: entityId,
        type: CommentType.COMMENT,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId()
      };

      const mockSocialProof = useGraphqlClient().models.SocialProof
        .get as jest.Mock;

      mockSocialProof.mockResolvedValue({
        data: {
          version: 1,
          id: 'social-proof',
          likesCount: 0,
          commentsCount: 1
        }
      });

      const mockCommentDelete = useGraphqlClient().models.Comment
        .delete as jest.Mock;
      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockCommentDelete.mockResolvedValue({ data: mockComment });

      mockListComments.mockImplementation(
        (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockComment]
            };
          } else {
            return { data: [] };
          }
        }
      );

      const user = userEvent.setup();

      await renderUI();

      await screen.findByText(mockComment.content);
      expect(screen.queryByText(mockComment.content)).toBeInTheDocument();

      expect(
        screen.getByText('1 Comment', { exact: false })
      ).toBeInTheDocument();
      const deleteButton = screen.getAllByRole('link', { name: 'Delete' })[0];
      await user.click(deleteButton);

      // Ensure the comment is removed from the UI
      expect(screen.queryByText(mockComment.content)).not.toBeInTheDocument();
      expect(
        screen.getByText('0 Comments', { exact: false })
      ).toBeInTheDocument();

      expect(mockCommentDelete).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.stringMatching(mockComment.id)
        })
      );
    });

    it('should handle delete comment subscription', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';

      const mockComment = {
        id: 'mock-comment-id',
        entityId,
        content: 'This is a test parent comment',
        likesCount: 0,
        type: CommentType.COMMENT,
        parentId: entityId,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: 'other-user'
      };

      const mockCommentSubscribe = useGraphqlClient().models.Comment.onDelete(
        {} as any
      ).subscribe as jest.Mock;

      const mockSocialProof = useGraphqlClient().models.SocialProof
        .get as jest.Mock;

      mockSocialProof.mockResolvedValue({
        data: {
          version: 1,
          id: 'social-proof',
          likesCount: 0,
          commentsCount: 1
        }
      });

      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockComment]
            };
          } else {
            return { data: [] };
          }
        }
      );

      await renderUI();

      await screen.findByText(mockComment.content);

      expect(
        screen.getByText('1 Comment', { exact: false })
      ).toBeInTheDocument();

      const nextSubscription = mockCommentSubscribe.mock.calls.at(-1)?.at(0)
        ?.next as jest.Mock;

      await act(async () => {
        nextSubscription?.(mockComment);
      });

      expect(screen.queryByText(mockComment.content)).toBeNull();

      expect(
        screen.getByText('0 Comments', { exact: false })
      ).toBeInTheDocument();
    });

    it('should update comment', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';

      const mockComment = {
        id: 'existing-comment-id',
        entityId,
        parentId: entityId,
        type: CommentType.COMMENT,
        content: 'This is a test comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId()
      };

      const updatedContent = 'This is an updated test comment';

      const mockCommentUpdate = useGraphqlClient().models.Comment
        .update as jest.Mock;
      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockComment]
            };
          } else {
            return { data: [] };
          }
        }
      );
      mockCommentUpdate.mockResolvedValue({
        data: { ...mockComment, content: updatedContent }
      });

      const user = userEvent.setup();

      await renderUI();

      await screen.findByText(mockComment.content);

      const editButton = screen.getByRole('link', { name: 'Edit' });
      await user.click(editButton);

      const editors = screen.getAllByTestId('rich-text-editor-input');
      const editor = editors.at(-1);
      editor && (await user.clear(editor));
      editor && (await user.type(editor, updatedContent));

      const submitButton = screen.getByRole('button', { name: 'Edit' });
      await user.click(submitButton);

      expect(screen.queryByText(updatedContent)).toBeInTheDocument();

      expect(mockCommentUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.stringMatching(mockComment.id),
          content: expect.stringMatching(updatedContent)
        })
      );
    });

    it('should handle update comment subscription', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';

      const mockComment = {
        id: 'existing-comment-id',
        entityId,
        parentId: entityId,
        type: CommentType.COMMENT,
        content: 'This is a test comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: 'other-user'
      };

      const mockCommentSubscribe = useGraphqlClient().models.Comment.onUpdate(
        {} as any
      ).subscribe as jest.Mock;

      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockComment]
            };
          } else {
            return { data: [] };
          }
        }
      );

      await renderUI();

      await screen.findByText(mockComment.content);

      const nextSubscription = mockCommentSubscribe.mock.calls.at(-1)?.at(0)
        ?.next as jest.Mock;

      const updatedContent = 'This is updated test comment';

      act(() => {
        nextSubscription?.({ ...mockComment, content: updatedContent });
      });

      expect(await screen.findByText(updatedContent)).toBeInTheDocument();
    });

    it('should rollback update for update comment error', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';

      const mockComment = {
        id: 'existing-comment-id',
        entityId,
        parentId: entityId,
        type: CommentType.COMMENT,
        content: 'This is a test comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId()
      };

      const updatedContent = 'This is an updated test comment';

      const mockCommentUpdate = useGraphqlClient().models.Comment
        .update as jest.Mock;
      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockComment]
            };
          } else {
            return { data: [] };
          }
        }
      );
      mockCommentUpdate.mockResolvedValue({
        errors: [new GraphQLError('Failed to update')]
      });

      const user = userEvent.setup();

      await renderUI();

      await screen.findByText(mockComment.content);

      const editButton = screen.getByRole('link', { name: 'Edit' });
      await user.click(editButton);

      const editors = screen.getAllByTestId('rich-text-editor-input');
      const editor = editors.at(-1);
      editor && (await user.clear(editor));
      editor && (await user.type(editor, updatedContent));

      const submitButton = screen.getByRole('button', { name: 'Edit' });
      await user.click(submitButton);

      expect(screen.queryByText(updatedContent)).toBeNull();

      expect(mockCommentUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.stringMatching(mockComment.id),
          content: expect.stringMatching(updatedContent)
        })
      );
    });

    it('should create reply comment', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';

      const mockComment = {
        id: 'new-comment-id',
        entityId,
        content: 'This is a test parent comment',
        likesCount: 0,
        type: CommentType.COMMENT,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId(),
        parentId: entityId
      };

      const mockReply = {
        id: 'new-reply-comment-id',
        type: CommentType.REPLY,
        entityId,
        content: 'This is a test reply comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId(),
        parentId: mockComment.id
      };

      const mockCommentCreate = useGraphqlClient().models.Comment
        .create as jest.Mock;

      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockComment]
            };
          } else {
            return { data: [] };
          }
        }
      );
      mockCommentCreate.mockResolvedValue({ data: mockReply });

      const user = userEvent.setup();

      await renderUI();

      await screen.findByText(mockComment.content);
      await waitFor(() => {
        expect(queryClient.isFetching()).toBe(0);
      });

      const replyLink = screen.getByRole('link', { name: 'Reply' });
      await userEvent.click(replyLink);

      const editors = screen.getAllByTestId('rich-text-editor-input');
      const editor = editors.at(-1);
      editor && (await user.type(editor, mockReply.content));

      const replyButton = screen.getByRole('button', { name: 'Reply' });
      await user.click(replyButton);

      expect(await screen.findByText(mockReply.content)).toBeInTheDocument();

      expect(mockCommentCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.stringMatching(mockReply.content),
          parentId: expect.stringMatching(mockReply.parentId)
        }),
        expect.objectContaining({
          selectionSet: listCommentsSelectionSet
        })
      );
    });

    it('should handle create reply subscription', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const entityId = 'test-entity-id';

      const mockComment = {
        id: 'new-comment-id',
        entityId,
        type: CommentType.COMMENT,
        content: 'This is a test parent comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: 'another-user-id',
        parentId: entityId
      };

      const mockReply = {
        id: 'new-reply-comment-id',
        entityId,
        type: CommentType.REPLY,
        content: 'This is a test reply comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: 'another-user-id',
        parentId: mockComment.id
      };

      const mockCommentSubscribe = useGraphqlClient().graphql({
        query: commentCreateSubscription
      }).subscribe as jest.Mock;
      // @ts-ignore
      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockComment]
            };
          } else {
            return { data: [] };
          }
        }
      );

      await renderUI();

      await waitFor(() => {
        expect(queryClient.isFetching()).toBe(0);
      });

      const nextSubscription = mockCommentSubscribe.mock.calls.at(-1)?.at(0)
        ?.next as jest.Mock;

      act(() => {
        nextSubscription?.({ data: { onCreateComment: mockReply } });
      });

      expect(await screen.findByText(mockReply.content)).toBeInTheDocument();
    });

    it('should delete reply comment', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const mockParentCommentId = 'parent-comment-id';
      const entityId = 'test-entity-id';

      const mockReplyComment = {
        id: 'reply-comment-id',
        entityId,
        type: CommentType.REPLY,
        content: 'This is a test reply comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId(),
        parentId: mockParentCommentId
      };

      const mockParentComment = {
        id: mockParentCommentId,
        parentId: entityId,
        type: CommentType.COMMENT,
        entityId,
        content: 'This is a test parent comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId()
      };

      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        async (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockParentComment]
            };
          } else if (
            payload.type === CommentType.REPLY &&
            payload.parentIdCreatedAt?.beginsWith?.parentId ===
              mockParentCommentId
          ) {
            return { data: [mockReplyComment] };
          } else {
            return { data: [] };
          }
        }
      );

      const mockDeleteComment = useGraphqlClient().models.Comment
        .delete as jest.Mock;
      mockDeleteComment.mockResolvedValue({
        data: mockReplyComment
      });

      const user = userEvent.setup();

      await renderUI();

      await screen.findByText(mockReplyComment.content);

      const deleteLinks = screen.getAllByRole('link', { name: 'Delete' });
      const deleteLink = deleteLinks.at(-1);

      deleteLink && (await user.click(deleteLink));

      // Ensure the reply comment is removed from the UI
      expect(
        screen.queryByText(mockReplyComment.content)
      ).not.toBeInTheDocument();

      expect(mockDeleteComment).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.stringMatching(mockReplyComment.id)
        })
      );
    });

    it('should handle delete reply subscription', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const mockParentCommentId = 'parent-comment-id';
      const entityId = 'test-entity-id';

      const mockReplyComment = {
        id: 'reply-comment-id',
        entityId,
        parentId: mockParentCommentId,
        type: CommentType.REPLY,
        content: 'This is a test reply comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: 'other-user'
      };

      const mockParentComment = {
        id: mockParentCommentId,
        entityId,
        parentId: entityId,
        type: CommentType.COMMENT,
        content: 'This is a test parent comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: 'other-user'
      };

      const mockCommentSubscribe = useGraphqlClient().models.Comment.onDelete(
        {} as any
      ).subscribe as jest.Mock;

      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        async (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockParentComment]
            };
          } else if (
            payload.type === CommentType.REPLY &&
            payload.parentIdCreatedAt?.beginsWith?.parentId ===
              mockParentCommentId
          ) {
            return { data: [mockReplyComment] };
          } else {
            return { data: [] };
          }
        }
      );

      await renderUI();
      await screen.findByText(mockReplyComment.content);

      const nextSubscription = mockCommentSubscribe.mock.calls.at(-1)?.at(0)
        ?.next as jest.Mock;

      await act(async () => {
        nextSubscription?.(mockReplyComment);
      });

      // Ensure the reply comment is removed from the UI
      expect(
        screen.queryByText(mockReplyComment.content)
      ).not.toBeInTheDocument();
    });

    it('should rollback update for delete error on reply comment', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const mockParentCommentId = 'parent-comment-id';
      const entityId = 'test-entity-id';

      const mockReplyComment = {
        id: 'reply-comment-id',
        entityId,
        parentId: mockParentCommentId,
        type: CommentType.REPLY,
        content: 'This is a test reply comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId()
      };

      const mockParentComment = {
        id: mockParentCommentId,
        entityId,
        type: CommentType.COMMENT,
        content: 'This is a test parent comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId(),
        parentId: entityId
      };

      const mockCommentDelete = useGraphqlClient().models.Comment
        .delete as jest.Mock;
      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        async (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockParentComment]
            };
          } else if (
            payload.type === CommentType.REPLY &&
            payload.parentIdCreatedAt?.beginsWith?.parentId ===
              mockParentCommentId
          ) {
            return { data: [mockReplyComment] };
          } else {
            return { data: [] };
          }
        }
      );

      mockCommentDelete.mockRejectedValue({
        errors: [new GraphQLError('Failed to delete reply comment')]
      });

      const user = userEvent.setup();

      await renderUI();

      await screen.findByText(mockReplyComment.content);

      const deleteLink = screen.getAllByRole('link', { name: 'Delete' }).at(-1);

      deleteLink && (await user.click(deleteLink));

      // Ensure the reply comment is still visible on the UI due to rollback
      expect(screen.queryByText(mockReplyComment.content)).toBeInTheDocument();

      expect(mockCommentDelete).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.stringMatching(mockReplyComment.id)
        })
      );
    });

    it('should update reply comment', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const mockParentCommentId = 'parent-comment-id';
      const entityId = 'test-entity-id';

      const mockReplyComment = {
        id: 'reply-comment-id',
        entityId,
        content: 'This is a test reply comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        owner: authStore.get.userId(),
        type: CommentType.REPLY,
        parentId: mockParentCommentId
      };
      const mockParentComment = {
        id: mockParentCommentId,
        parentId: entityId,
        entityId,
        content: 'This is a test parent comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        type: CommentType.COMMENT,
        owner: authStore.get.userId()
      };

      const updatedContent = 'This is an updated test reply comment';

      const mockCommentUpdate = useGraphqlClient().models.Comment
        .update as jest.Mock;
      mockCommentUpdate.mockResolvedValue({
        data: { ...mockReplyComment, content: updatedContent }
      });

      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        async (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockParentComment]
            };
          } else if (
            payload.type === CommentType.REPLY &&
            payload.parentIdCreatedAt?.beginsWith?.parentId ===
              mockParentCommentId
          ) {
            return { data: [mockReplyComment] };
          } else {
            return { data: [] };
          }
        }
      );

      const user = userEvent.setup();

      await renderUI();

      await screen.findByText(mockReplyComment.content);

      const editLink = screen.getAllByRole('link', { name: 'Edit' }).at(-1);

      editLink && (await user.click(editLink));

      const editors = screen.getAllByTestId('rich-text-editor-input');
      const editor = editors.at(-1);
      editor && (await user.clear(editor));
      editor && (await user.type(editor, updatedContent));

      const submitButton = screen.getByRole('button', { name: 'Edit' });
      await user.click(submitButton);

      expect(screen.queryByText(updatedContent)).toBeInTheDocument();

      expect(mockCommentUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.stringMatching(mockReplyComment.id),
          content: expect.stringMatching(updatedContent)
        })
      );
    });

    it('should handle update reply subscription', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const mockParentCommentId = 'parent-comment-id';
      const entityId = 'test-entity-id';

      const mockReplyComment = {
        id: 'reply-comment-id',
        entityId,
        content: 'This is a test reply comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        type: CommentType.REPLY,
        owner: 'other-user',
        parentId: mockParentCommentId
      };
      const mockParentComment = {
        id: mockParentCommentId,
        parentId: entityId,
        entityId,
        content: 'This is a test parent comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        type: CommentType.COMMENT,
        owner: 'other-user'
      };

      const updatedContent = 'This is an updated test reply comment';

      const mockCommentSubscribe = useGraphqlClient().models.Comment.onUpdate(
        {} as any
      ).subscribe as jest.Mock;
      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        async (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockParentComment]
            };
          } else if (
            payload.type === CommentType.REPLY &&
            payload.parentIdCreatedAt?.beginsWith?.parentId ===
              mockParentCommentId
          ) {
            return { data: [mockReplyComment] };
          } else {
            return { data: [] };
          }
        }
      );

      await renderUI();

      await screen.findByText(mockReplyComment.content);

      const nextSubscription = mockCommentSubscribe.mock.calls.at(-1)?.at(0)
        ?.next as jest.Mock;

      act(() => {
        nextSubscription?.({ ...mockReplyComment, content: updatedContent });
      });

      expect(await screen.findByText(updatedContent)).toBeInTheDocument();
    });

    it('should rollback for update reply comment error', async () => {
      const {
        useGraphqlClient
      }: typeof import('@/utils/amplify-utils-client') = jest.requireMock(
        '@/utils/amplify-utils-client'
      );

      const mockParentCommentId = 'parent-comment-id';
      const entityId = 'test-entity-id';

      const mockReplyComment = {
        id: 'reply-comment-id',
        entityId,
        content: 'This is a test reply comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        type: CommentType.REPLY,
        owner: authStore.get.userId(),
        parentId: mockParentCommentId
      };
      const mockParentComment = {
        id: mockParentCommentId,
        parentId: entityId,
        entityId,
        content: 'This is a test parent comment',
        likesCount: 0,
        author: {
          displayName: 'Test User'
        },
        createdAt: new Date().toISOString(),
        type: CommentType.COMMENT,
        owner: authStore.get.userId()
      };

      const updatedContent = 'This is an updated test reply comment';

      const mockCommentUpdate = useGraphqlClient().models.Comment
        .update as jest.Mock;
      const mockListComments = useGraphqlClient().models.Comment
        .listCommentByType as jest.Mock;

      mockListComments.mockImplementation(
        async (payload: ListCommentByTypeQueryVariables) => {
          if (payload.type === CommentType.COMMENT) {
            return {
              data: [mockParentComment]
            };
          } else if (
            payload.type === CommentType.REPLY &&
            payload.parentIdCreatedAt?.beginsWith?.parentId ===
              mockParentCommentId
          ) {
            return { data: [mockReplyComment] };
          } else {
            return { data: [] };
          }
        }
      );
      mockCommentUpdate.mockResolvedValue({
        errors: [new GraphQLError('Failed to update reply')]
      });

      const user = userEvent.setup();

      await renderUI();

      await screen.findByText(mockReplyComment.content);

      const editLink = screen.getAllByRole('link', { name: 'Edit' }).at(-1);

      editLink && (await user.click(editLink));

      const editors = screen.getAllByTestId('rich-text-editor-input');
      const editor = editors.at(-1);
      editor && (await user.clear(editor));
      editor && (await user.type(editor, updatedContent));

      const submitButton = screen.getByRole('button', { name: 'Edit' });
      await user.click(submitButton);

      expect(screen.queryByText(mockReplyComment.content)).toBeInTheDocument();

      expect(mockCommentUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.stringMatching(mockReplyComment.id),
          content: expect.stringMatching(updatedContent)
        })
      );
    });
  });
});
