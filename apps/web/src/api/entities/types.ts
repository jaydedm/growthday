import type { Schema } from '@/schema';
import { Nullable, OverridePathToArray } from '@/types';
import { SelectionSet } from 'aws-amplify/data';

export const parentEntitySelectionSet = [
  'slugId',
  'type',
  'title',
  'description',
  'order',
  'shareContent.title',
  'shareContent.description',
  'shareContent.images.type',
  'shareContent.images.url',
  'images.type',
  'images.url',
  'assets.*',
  'assets.type.*',
  'children.entities.*',
] as const;

export type ParentEntityItem = OverridePathToArray<
  SelectionSet<Schema['Entity']['type'], typeof parentEntitySelectionSet>,
  'images' | 'shareContent.images'
>;

// TODO: Determine source of type discrepancy below
export type EntityItem = Schema['Entity']['type'] // Omit<ParentEntityItem, 'children'>;

export const searchEntitySelectionSet = [
  'slugId',
  'type',
  'title',
  'description',
  'order',
  'shareContent.title',
  'shareContent.description',
  'shareContent.images.type',
  'shareContent.images.url',
  'images.type',
  'images.url',
] as const;

// SelectionSet generates incorrect types for custom array fields. thereby it needs to be overwritten to array type
export type SearchEntityItem = OverridePathToArray<
  SelectionSet<Schema['Entity']['type'], typeof searchEntitySelectionSet>,
  'images' | 'shareContent.images'
>;
