import { TreeItem2, TreeItem2Props } from '@mui/x-tree-view/TreeItem2';
// import { GetEntityParentItem } from '../../types';
import { styled } from '@mui/material/styles';
import { treeItemClasses } from '@mui/x-tree-view/TreeItem';

const StyledTreeItemWithChild = styled(TreeItem2)(({ theme }) => ({
  [`& > .${treeItemClasses.content}`]: {
    borderRadius: theme.spacing(0.5),
    padding: theme.spacing(1, 1),
    margin: theme.spacing(1, 0),
    [`& > .${treeItemClasses.label}`]: {
      fontWeight: 500,
    },
  },
}));

export type OutlineTreeItemWithChildProps = TreeItem2Props & {
  item: any; // GetEntityParentItem;
  itemId: string;
};

export function OutlineTreeItemWithChild({
  item,
  ...props
}: OutlineTreeItemWithChildProps) {
  return <StyledTreeItemWithChild label={item.title} {...props} />;
}
