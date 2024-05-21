'use client';

import { OutlineTreeItem } from './outline-tree-item';
import { OutlineTreeItemWithChild } from './outline-tree-item-with-child';
import { authStore } from '@/stores/auth-store';
import compact from 'lodash-es/compact';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { useParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
// import { GetEntityParentItem, GetEntityItem } from '../../types';

export type MediaOutlineProps = {
  parentEntity: any; // GetEntityParentItem;
  entity: any; // GetEntityItem;
};

export function MediaOutline({ parentEntity }: MediaOutlineProps) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const { slug = [] } = useParams<{ slug: string[] | string }>();
  const activeSlugId = Array.isArray(slug) ? slug[1] : slug;

  const renderTreeItem = useCallback(
    (item: any /* GetEntityItem */) => {
      const itemId = `item#${item.slugId}`;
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
    (items: Array<any /*GetEntityParentItem*/ | null | undefined> | null | undefined) =>
      compact(items)
        .sort((a, b) => a.order - b.order)
        .map((item) => {
          const childItems = compact(item.children?.items);
          const itemId = `parent#${item.id}`;
          return childItems.length ? (
            <OutlineTreeItemWithChild item={item} itemId={itemId} key={item.id}>
              {renderTreeItems(childItems)}
            </OutlineTreeItemWithChild>
          ) : (
            renderTreeItem(item)
          );
        }),
    [renderTreeItem]
  );

  const defaultExpandedItems = useMemo(() => {
    let defaultExpandedItems: string[] = [];
    parentEntity.children?.items.forEach((item: any) => {
      if (item) {
        const isSelected = item.children?.items.some(
          (childItem: any) => childItem?.slugId === activeSlugId
        );
        if (isSelected) {
          defaultExpandedItems.push(`parent#${item.id}`);
        }
      }
    });
    return defaultExpandedItems;
  }, [parentEntity.children?.items, activeSlugId]);

  return (
    <SimpleTreeView
      sx={{ p: 2 }}
      disableSelection
      disabledItemsFocusable
      defaultExpandedItems={defaultExpandedItems}
      defaultSelectedItems={`item#${activeSlugId}`}
    >
      {renderTreeItems(parentEntity.children?.items)}
    </SimpleTreeView>
  );
}
