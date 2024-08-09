'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { coerceArray } from '@/utils/coerce-array';
import { isParentEntityItem } from '@/utils/filter-entity-relationship';
import sortBy from 'lodash-es/sortBy';
import { OutlineTreeItem } from './outline-tree-item';
import { OutlineTreeItemWithChild } from './outline-tree-item-with-child';
import { authStore } from '@/stores/auth-store';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { useParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import compact from 'lodash-es/compact';
import last from 'lodash-es/last';

export type EntityOutlineProps = {
  parentEntity: ParentEntityItem;
};

export function EntityOutline({ parentEntity }: EntityOutlineProps) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const { slug = [] } = useParams<{ slug: string[] | string }>();
  const activeSlugId = last(coerceArray(slug));

  const renderTreeItem = useCallback(
    (item: EntityItem) => {
      const itemId = `item#${item.slugId}`;
      return (
        <OutlineTreeItem
          item={item}
          itemId={itemId}
          authorized={isSignedIn}
          key={item.slugId}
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
          const itemId = `parent#${item.slugId}`;
          return (
            <OutlineTreeItemWithChild
              item={item}
              itemId={itemId}
              key={item.slugId}
            >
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
          (childItem) => childItem?.slugId === activeSlugId
        );
        if (isSelected) {
          defaultExpandedItems.push(`parent#${item.slugId}`);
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
