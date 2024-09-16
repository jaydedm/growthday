import { GraphQLResult } from 'aws-amplify/api';
import { Schema } from '../../../../data/resource';
import { appsyncClient } from '../../../utils/appsync-client';
import { AppsyncMutation } from '../../../types/graphql-types';

type Entity = Schema['Entity']['type'];

export type UpdateMeetupInput = { input: Schema['Entity']['updateType'] };
export type UpdateMeetupResponse = Pick<Entity, 'liveState' | 'slugId'>;

/**
 * GraphQL mutation for updating a meetup. Used to update the live state
 * and the room information when the room goes live. Also used when meetup is ended
 */
export const updateEntityMutation = /* GraphQL */ `
  mutation UpdateEntity(
    $input: UpdateEntityInput!
  ) {
    updateEntity(input: $input) {
      liveState
      slugId
    }
  }
` as AppsyncMutation<UpdateMeetupInput, UpdateMeetupResponse>;

export type CreateMeetupInput = { input: Schema['Entity']['createType'] };
export type CreateMeetupResponse = {
  createEntity: Schema['CreateMeetupResponse']['type'];
};

/**
 * GraphQL mutation for creating a meetup. Needs to be created by a lambda
 * so that there is no ownership
 */
export const createEntityMutation = /* GraphQL */ `
  mutation CreateEntity(
    $input: CreateEntityInput!
  ) {
    createEntity(input: $input) {
      slugId
    }
  }
` as AppsyncMutation<CreateMeetupInput, CreateMeetupResponse>;

export type CreateAssetInput = { input: Schema['Asset']['createType'] };
export type CreateAssetResponse = {
  createAsset: Pick<
    Schema['Asset']['type'],
    'entityId' | 'assetType' | 'locator'
  >;
};

/**
 * GraphQL mutation for creating an entity asset. Used to store the Daily.co room URL for the meetup
 */
export const createAssetMutation = /* GraphQL */ `
  mutation CreateAsset(
  $input: CreateAssetInput!
) {
  createAsset(input: $input) {
    entityId
    assetType
    locator
  }
}
` as AppsyncMutation<CreateAssetInput, CreateAssetResponse>;

/**
 * @param input - The payload to create the meetup
 * @throws - Throws an array of errors if the GraphQL operation fails.
 */
export async function createMeetup(input: CreateMeetupInput['input']) {
  const createResponse = await appsyncClient.graphql({
    query: createEntityMutation,
    variables: { input }
  });

  if (createResponse.errors?.length) {
    // If errors exist, throw them
    throw createResponse.errors;
  }
  // If no errors, the function completes successfully
  return createResponse.data?.createEntity;
}

/**
 * @param input - The payload to create asset
 * @throws - Throws an array of errors if the GraphQL operation fails.
 */
export async function createAsset(input: CreateAssetInput['input']) {
  const createResponse = await appsyncClient.graphql({
    query: createAssetMutation,
    variables: { input }
  });

  if (createResponse.errors?.length) {
    // If errors exist, throw them
    throw createResponse.errors;
  }
  return createResponse.data?.createAsset;
}
/**
 * @param input - The input containing slugId, virtualLocation (optional), and liveState.
 * @throws - Throws an array of errors if the GraphQL operation fails.
 */
export async function updateMeetup(input: UpdateMeetupInput['input']) {
  const updateResponse = (await appsyncClient.graphql({
    query: updateEntityMutation,
    variables: { input }
  })) as GraphQLResult;

  if (updateResponse.errors?.length) {
    // If errors exist, throw them
    throw updateResponse.errors;
  }
  // If no errors, the function completes successfully
}
