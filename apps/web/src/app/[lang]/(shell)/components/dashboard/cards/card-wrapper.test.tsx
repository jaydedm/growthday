import type { EntityItem } from '@/api/entities/types';
import { CommentSelectionSetResponse } from '@/app/[lang]/(shell)/learn/api/comments/read';
import { render } from '@/jest/test-utils';
import { EditorProps } from '@/libs/editor/types';
import { getQueryClient } from '@/libs/react-query/client';
import { User } from '@/types';
import { QueryClient } from '@tanstack/react-query';
import { Editor } from '@tiptap/core';
import { Session } from 'next-auth';
import { ReactNode } from 'react';
import { v4 as uuidV4 } from 'uuid';
import { DashboardCardWrapper } from './card-wrapper';

jest.mock('@aws-amplify/storage', () => ({
  getUrl: jest.fn()
}));

jest.mock('@rudderstack/analytics-js', () => ({
  RudderAnalytics: jest.fn().mockImplementation(() => ({
    load: jest.fn(),
    ready: jest.fn((cb) => cb())
  }))
}));

jest.mock('@/libs/amplify/client', () => {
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

const parentType = 'ENTITY';

const entity = {
  id: 'test-entity-id'
  // other entity properties
} as unknown as EntityItem;

const user = {
  sub: uuidV4()
} as User;

type RenderUIProps = {
  children?: ReactNode;
  session?: Session;
};

function createSessionFromUser(inputUser: User): Session {
  return { user: inputUser, idToken: '', accessToken: '', expires: '' };
}

async function renderUI({ children, session }: RenderUIProps = {}) {
  const result = render(
    <DashboardCardWrapper
      disableComments={false}
      parentId={entity.id}
      parentType={parentType as CommentSelectionSetResponse['parentType']}
    >
      {children}
    </DashboardCardWrapper>,
    { session }
  );

  return result;
}

describe('Card Media Wrapper', () => {
  let queryClient: QueryClient;
  beforeEach(() => {
    queryClient = getQueryClient();
  });

  afterEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  describe('Comment', () => {
    it('should render children correctly', async () => {
      const children = <div data-testid="child">Child Content</div>;
      const { getByTestId } = await renderUI({
        children,
        session: createSessionFromUser(user)
      });
      expect(getByTestId('child')).toBeInTheDocument();
    });

    // TODO Copy all resolved Comments test rom entity wrapper
  });
});
