'use client';

import { authStore } from '@/stores/auth-store';
import { compact } from '@/utils/compact';
import { styled } from '@mui/material/styles';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { SyntheticEvent, useCallback, useMemo } from 'react';
import { GetEntityParentItem, GetEntityItem } from '../types';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';

export type MediaOutlineProps = {
  parentMedia: GetEntityParentItem;
  media: GetEntityItem;
};

const StyledTreeItemWithChild = styled(TreeItem)(({ theme }) => ({
  [`& > .${treeItemClasses.content}`]: {
    borderRadius: theme.spacing(0.5),
    padding: theme.spacing(1, 1),
    margin: theme.spacing(1, 0),
    [`& > .${treeItemClasses.label}`]: {
      fontWeight: 500,
    },
  },
}));

const StyledTreeItemMedia = styled(TreeItem, {
  shouldForwardProp: (propName) => propName !== 'authorized',
})<{ authorized: boolean }>(({ theme, authorized }) => ({
  [`& > .${treeItemClasses.content}`]: {
    borderRadius: theme.spacing(0.5),
    padding: theme.spacing(0.75, 1),
    margin: theme.spacing(0.5, 0),

    [`& > .${treeItemClasses.label}`]: {
      fontSize: '0.95rem',
    },

    [`& > .${treeItemClasses.iconContainer}`]: {
      marginRight: '0.25rem',
      width: '1.8rem',
      height: '1.8rem',
      backgroundColor: authorized
        ? `rgba(${theme.palette.primary.mainChannel} / 0.16)`
        : theme.palette.grey[300],
      borderRadius: '50%',

      svg: {
        color: authorized
          ? theme.palette.primary.main
          : theme.palette.grey[700],
        fontSize: '1.2rem',
        alignSelf: 'center',
      },
    },
  },
}));

export function MediaOutline({ parentMedia }: MediaOutlineProps) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const router = useRouter();
  const pathname = usePathname();
  const { slug = [] } = useParams<{ slug: string[] | string }>();
  const selectedSlug = Array.isArray(slug) ? slug[1] : slug;

  const buildItemPath = useCallback(
    (itemId: string) => {
      if (itemId.startsWith('media')) {
        const mediaSlugId = itemId.split('media#')[1];
        if (mediaSlugId && mediaSlugId !== selectedSlug) {
          return pathname.replace(selectedSlug, mediaSlugId);
        }
      }
    },
    [pathname, selectedSlug]
  );

  const onFocus = useCallback(
    (_: SyntheticEvent | null, itemId: string) => {
      const newPath = buildItemPath(itemId);
      if (newPath) {
        router.push(newPath);
      }
    },
    [buildItemPath, router]
  );

  const handleMouseEnter = useCallback(
    (itemId: string) => {
      const newPath = buildItemPath(itemId);
      if (newPath) {
        router.prefetch(newPath);
      }
    },
    [buildItemPath, router]
  );

  const renderMediaItem = useCallback(
    (media: GetEntityItem) => {
      const isTextCourse = !media.playbackContents?.items.length;
      const itemId = `media#${media.slugId}`;
      return (
        <StyledTreeItemMedia
          authorized={isSignedIn}
          onMouseEnter={() => handleMouseEnter(itemId)}
          slots={{
            endIcon: isSignedIn
              ? isTextCourse
                ? ArticleOutlinedIcon
                : PlayArrowRoundedIcon
              : LockOutlinedIcon,
          }}
          key={media.id}
          itemId={itemId}
          label={media.title}
        />
      );
    },
    [handleMouseEnter, isSignedIn]
  );

  const renderTreeItems = useCallback(
    (items: Array<GetEntityParentItem | null | undefined> | null | undefined) =>
      compact(items).map((item) => {
        const childItems = compact(item.children?.items);
        return childItems.length ? (
          <StyledTreeItemWithChild
            key={item.id}
            itemId={`parent#${item.id}`}
            label={item.title}
          >
            {renderTreeItems(childItems)}
          </StyledTreeItemWithChild>
        ) : (
          renderMediaItem(item)
        );
      }),
    [renderMediaItem]
  );

  const defaultExpandedItems = useMemo(() => {
    let defaultExpandedItems: string[] = [];
    parentMedia.children?.items.forEach((item) => {
      if (item) {
        const isSelected = item.children?.items.some(
          (childItem: any) => childItem?.slugId === selectedSlug
        );
        if (isSelected) {
          defaultExpandedItems.push(`parent#${item.id}`);
        }
      }
    });
    return defaultExpandedItems;
  }, [parentMedia.children?.items, selectedSlug]);

  return (
    <SimpleTreeView
      sx={{ p: 2 }}
      onItemFocus={onFocus}
      disableSelection
      disabledItemsFocusable
      defaultExpandedItems={defaultExpandedItems}
      defaultSelectedItems={`media#${selectedSlug}`}
    >
      {renderTreeItems(parentMedia.children?.items)}
    </SimpleTreeView>
  );
}
