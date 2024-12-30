'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { useAuthStore } from '@/stores/auth-store-provider';
import { coerceArray } from '@/utils/coerce-array';
import { isParentEntityItem } from '@/utils/filter-entity-relationship';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import compact from 'lodash-es/compact';
import last from 'lodash-es/last';
import sortBy from 'lodash-es/sortBy';
import { useParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { OutlineTreeItem } from './outline-tree-item';
import { OutlineTreeItemWithChild } from './outline-tree-item-with-child';

export type EntityOutlineProps = {
  parentEntity: ParentEntityItem;
};

export function EntityOutline({ parentEntity }: EntityOutlineProps) {
  const authStore = useAuthStore();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const { slug = [] } = useParams<{ slug: string[] | string }>();
  const activeSlugId = last(coerceArray(slug));

  const renderTreeItem = useCallback(
    (item: EntityItem) => {
      const itemId = `item#${item.id}`;
      return (
        <OutlineTreeItem
          item={item}
          itemId={itemId}
          authorized={isSignedIn}
          key={item.id}
          activeSlugId={activeSlugId}
        />
      );
    },
    [activeSlugId, isSignedIn]
  );

  const renderTreeItems = useCallback(
    (items: Array<ParentEntityItem | null | undefined> | null | undefined) => {
      const sortedItems = sortBy(compact(items), 'order');
      // @ts-ignore
      return sortedItems.map((item) => {
        if (isParentEntityItem(item)) {
          const childItems = compact(item.children?.entities);
          const itemId = `parent#${item.id}`;
          return (
            <OutlineTreeItemWithChild item={item} itemId={itemId} key={item.id}>
              {renderTreeItems(
                childItems as unknown as Array<
                  ParentEntityItem | null | undefined
                >
              )}
            </OutlineTreeItemWithChild>
          );
        }
        return renderTreeItem(item);
      });
    },
    [renderTreeItem]
  );

  const defaultExpandedItems = useMemo(() => {
    let defaultExpandedItems: string[] = [];
    parentEntity.children?.entities.forEach((item) => {
      if (item) {
        const isSelected = item.children?.entities.some(
          (childItem) => childItem?.id === activeSlugId
        );
        if (isSelected) {
          defaultExpandedItems.push(`parent#${item.id}`);
        }
      }
    });
    return defaultExpandedItems;
  }, [parentEntity.children?.entities, activeSlugId]);

  return (
    <SimpleTreeView
      sx={{ p: 2 }}
      disableSelection
      disabledItemsFocusable
      defaultExpandedItems={defaultExpandedItems}
      defaultSelectedItems={`item#${activeSlugId}`}
    >
      {renderTreeItems(
        parentEntity.children?.entities as unknown as Array<
          ParentEntityItem | null | undefined
        >
      )}
    </SimpleTreeView>
  );
}
