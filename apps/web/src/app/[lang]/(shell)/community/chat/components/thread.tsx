'use client';

import { CommentParentType } from '@/__generated__/API';
import { EntityComments } from '@/app/[lang]/(shell)/learn/components/comments/entity-comments';
import { CHPC_CHAT_ENTITLEMENT, ULTRA_CHAT_ENTITLEMENT } from '@/entitlements/constants';
import { useEntitlements } from '@/entitlements/hooks/use-entitlements';
import TabPanel from '@mui/lab/TabPanel';
import Card from '@mui/material/Card';
import dynamic from 'next/dynamic';

const CreateComment = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/create-comment'
    ).then((mod) => mod.CreateComment),
  { ssr: false }
);

const UnsubscribeView = dynamic(
  () =>
    import('./unsubscribe-view').then((mod) => mod.UnsubscribeView),
  { ssr: false }
);

export enum TabsEnum {
  General = 'General',
  CHPC = 'CHPC',
  ULTRA = 'ULTRA'
}

export enum TabsEntityId {
  General = 'general-community-chat',
  CHPC = 'chpc-community-chat',
  ULTRA = 'ultra-community-chat'
}

export type ChatThreadProps = {
  viewType: TabsEnum
};

export function ChatThread({
  viewType,
}: ChatThreadProps) {

  const entitlements = useEntitlements([viewType]);
  let displayChat = false;

  if (viewType === TabsEnum.CHPC) {
    displayChat = entitlements.userEntitlements?.includes(CHPC_CHAT_ENTITLEMENT);
  } else {
    displayChat = entitlements.userEntitlements?.includes(ULTRA_CHAT_ENTITLEMENT);
  }

  return (
    <TabPanel value={viewType} sx={{ padding: "1rem" }} >
      {displayChat ? <>
        <Card
          sx={{
            padding: '1rem',
            marginBottom: '2rem'
          }}
        >
          {/* TODO When ultra and CHPC entitlemens are setup just pass valye to parent id and chat will work*/}
          <CreateComment
            threadId={TabsEntityId[viewType]}
            parentType={CommentParentType.COMMUNITY_CHAT}
            parentId={TabsEntityId[viewType]}
          />
        </Card>
        <Card
          sx={{
            padding: '1rem',
            marginBottom: '2rem'
          }}
        >
          {/* TODO When ultra and CHPC entitlemens are setup just pass the selectedTab to parentid and threadId*/}
          <EntityComments
            parentId={TabsEntityId[viewType]}
            parentType={CommentParentType.COMMUNITY_CHAT}
            threadId={TabsEntityId[viewType]}
          />
        </Card>
      </> :
        <UnsubscribeView chatTitle={viewType} />}
    </TabPanel>
  );
}
