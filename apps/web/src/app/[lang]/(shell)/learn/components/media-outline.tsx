'use client';

import { authStore } from '@/stores/auth-store';
import { compact } from '@/utils/compact';
import { styled } from '@mui/material/styles';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { SyntheticEvent, useMemo } from 'react';
import { GetMediaParentItem, GetMediaItem } from '../types';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';

export type MediaOutlineProps = {
  parentMedia: GetMediaParentItem;
  media: GetMediaItem;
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

function renderMediaItem(media: GetMediaItem) {
  const isSignedIn = authStore.get.isSignedIn();
  const isTextCourse = !media.playbackContents?.items.length;
  return (
    <StyledTreeItemMedia
      authorized={isSignedIn}
      slots={{
        endIcon: isSignedIn
          ? isTextCourse
            ? ArticleOutlinedIcon
            : PlayArrowRoundedIcon
          : LockOutlinedIcon,
      }}
      key={media.id}
      itemId={`media#${media.slugId}`}
      label={media.title}
    />
  );
}

function renderTreeItems(
  items: Array<GetMediaParentItem | null | undefined> | null | undefined
) {
  return compact(items).map((item) => {
    const childItems = compact(item.childRelationships?.medias?.items);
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
  });
}

export function MediaOutline({ media, parentMedia }: MediaOutlineProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { slug = [] } = useParams<{ slug: string[] | string }>();
  const selectedSlug = Array.isArray(slug) ? slug[1] : slug;

  const onFocus = (_: SyntheticEvent | null, itemId: string) => {
    if (itemId.startsWith('media')) {
      const mediaSlugId = itemId.split('media#')[1];
      if (mediaSlugId && mediaSlugId !== selectedSlug) {
        const newPath = pathname.replace(selectedSlug, mediaSlugId);
        router.push(newPath);
      }
    }
  };

  const defaultExpandedItems = useMemo(() => {
    let defaultExpandedItems: string[] = [];
    parentMedia.childRelationships?.medias?.items.forEach((item) => {
      if (item) {
        const isSelected = item.childRelationships?.medias?.items.some(
          (childItem) => childItem?.slugId === selectedSlug
        );
        if (isSelected) {
          defaultExpandedItems.push(`parent#${item.id}`);
        }
      }
    });
    return defaultExpandedItems;
  }, [parentMedia.childRelationships?.medias?.items, selectedSlug]);

  return (
    <SimpleTreeView
      sx={{ p: 2 }}
      onItemFocus={onFocus}
      disableSelection
      disabledItemsFocusable
      defaultExpandedItems={defaultExpandedItems}
      defaultSelectedItems={`media#${selectedSlug}`}
    >
      {renderTreeItems(parentMedia.childRelationships?.medias?.items)}
    </SimpleTreeView>
  );
}
