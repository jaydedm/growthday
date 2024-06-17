import { HomeMediaCard } from '@/app/[lang]/(shell)/components/home/home-media-card';
import type { EntityItem } from '@/api/entities/types';
import { render, screen, act, waitFor } from '@/jest/test-utils';
import userEvent from '@testing-library/user-event';
import { QueryClient } from '@tanstack/react-query';
import { getQueryClient } from '@/utils/react-query-client';
import { authStore } from '@/stores/auth-store';
import Chance from 'chance';
import { GraphQLError } from 'graphql';
import { User } from '@/types';

jest.mock('@rudderstack/analytics-js', () => ({
  RudderAnalytics: jest.fn().mockImplementation(() => ({
    load: jest.fn(),
    ready: jest.fn((cb) => cb()),
  })),
}));

jest.mock('@/utils/amplify-utils-client', () => {
  const mockCreate = jest.fn();
  const mockDelete = jest.fn();
  const mockGetProof = jest.fn();
  const mockListLikes = jest.fn();

  const mockSocialProofCreateUnsubscribeHandler = jest.fn();
  const mockSocialProofCreateSubscriptionHandler = jest
    .fn()
    .mockReturnValue({ unsubscribe: mockSocialProofCreateUnsubscribeHandler });
  const mockSocialProofOnCreate = jest.fn().mockReturnValue({
    subscribe: mockSocialProofCreateSubscriptionHandler,
  });

  const mockSocialProofUpdateUnsubscribeHandler = jest.fn();
  const mockSocialProofUpdateSubscriptionHandler = jest
    .fn()
    .mockReturnValue({ unsubscribe: mockSocialProofUpdateUnsubscribeHandler });
  const mockSocialProofOnUpdate = jest.fn().mockReturnValue({
    subscribe: mockSocialProofUpdateSubscriptionHandler,
  });
  return {
    useGraphqlClient: () => ({
      models: {
        EntityLike: {
          create: mockCreate,
          delete: mockDelete,
          listEntityLikeByEntityIdAndUserProfileId: mockListLikes,
        },
        SocialProof: {
          get: mockGetProof,
          onCreate: mockSocialProofOnCreate,
          onUpdate: mockSocialProofOnUpdate,
        },
      },
    }),
  };
});

const entity = {
  slugId: 'test-entity-id',
  id: 'test-entity-id',
  // other entity properties
} as unknown as EntityItem;

const chance = new Chance();

const user = {
  sub: chance.guid(),
} as User;

describe('Home Media Card', () => {
  let queryClient: QueryClient;
  beforeEach(() => {
    authStore.set.userState(user);
    queryClient = getQueryClient();
  });

  afterEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  it('should render children correctly', () => {
    const children = <div data-testid="child">Child Content</div>;
    const { getByTestId } = render(
      <HomeMediaCard entity={entity}>{children}</HomeMediaCard>
    );
    expect(getByTestId('child')).toBeInTheDocument();
  });

  it('should handle like and unlike correctly', async () => {
    const { useGraphqlClient }: typeof import('@/utils/amplify-utils-client') =
      jest.requireMock('@/utils/amplify-utils-client');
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
      data: [],
    });

    mockSocialProof.mockResolvedValue({
      data: null,
    });

    mockCreateEntityLike.mockResolvedValue({
      data: {
        id: 'like-id',
        entityId: entity.slugId,
        userProfileId: 'user-id',
      },
    });

    mockDeleteEntityLike.mockResolvedValue({});

    const user = userEvent.setup();

    render(<HomeMediaCard entity={entity} />);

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
    const { useGraphqlClient }: typeof import('@/utils/amplify-utils-client') =
      jest.requireMock('@/utils/amplify-utils-client');
    const mockCreateEntityLike = useGraphqlClient().models.EntityLike
      .create as jest.Mock;
    const mockSocialProof = useGraphqlClient().models.SocialProof
      .get as jest.Mock;

    // @ts-ignore
    const mockListLikes = useGraphqlClient().models.EntityLike
      .listEntityLikeByEntityIdAndUserProfileId as jest.Mock;

    mockListLikes.mockResolvedValue({
      data: [],
    });

    mockSocialProof.mockResolvedValue({
      data: null,
    });

    mockCreateEntityLike.mockRejectedValue(new GraphQLError('Failed'));

    const user = userEvent.setup();

    render(<HomeMediaCard entity={entity} />);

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
    const { useGraphqlClient }: typeof import('@/utils/amplify-utils-client') =
      jest.requireMock('@/utils/amplify-utils-client');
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
      userProfileId: 'user-id',
    };

    mockListLikes.mockResolvedValue({
      data: [entityLike],
    });

    mockSocialProof.mockResolvedValue({
      data: {
        entityId: entityLike.entityId,
        likesCount: 1,
      },
    });

    mockDeleteLike.mockRejectedValue(new GraphQLError('Failed'));

    const user = userEvent.setup();

    render(<HomeMediaCard entity={entity} />);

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

  it('should handle subscription to like count changes', async () => {
    const { useGraphqlClient }: typeof import('@/utils/amplify-utils-client') =
      jest.requireMock('@/utils/amplify-utils-client');

    const mockSocialProof = useGraphqlClient().models.SocialProof
      .get as jest.Mock;

    // @ts-ignore
    const mockListLikes = useGraphqlClient().models.EntityLike
      .listEntityLikeByEntityIdAndUserProfileId as jest.Mock;

    mockListLikes.mockResolvedValue({
      data: [],
    });

    mockSocialProof.mockResolvedValue({
      data: null,
    });

    render(<HomeMediaCard entity={entity} />);

    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0);
    });

    // Simulate first like created
    const mockCreateSubscription =
      useGraphqlClient().models.SocialProof.onCreate().subscribe as jest.Mock;

    act(() => {
      const updater = mockCreateSubscription.mock.calls[0].at(-1)?.next;
      updater?.({
        entityId: entity.slugId,
        likesCount: 1,
      });
    });

    expect(await screen.findByText('1 Like')).toBeInTheDocument();

    // Simulate update to remove like
    const mockUpdateSubscription =
      useGraphqlClient().models.SocialProof.onUpdate().subscribe as jest.Mock;

    act(() => {
      const updater = mockUpdateSubscription.mock.calls[0].at(-1)?.next;
      updater?.({
        entityId: entity.slugId,
        likesCount: 0,
      });
    });

    expect(await screen.findByText('0 Likes')).toBeInTheDocument();
  });
});
