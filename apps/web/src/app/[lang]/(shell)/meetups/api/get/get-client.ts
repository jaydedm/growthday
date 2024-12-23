import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { getMeetupPreviewQuery, getMeetupQuery, MeetupSelectedSet } from "./query-options";
import { useGraphqlClient } from "@/libs/amplify/client";

export function useGetMeetup(slugId: MeetupSelectedSet['slugId']){
  const graphqlClient = useGraphqlClient()
  return useQuery(getMeetupQuery(slugId, graphqlClient))
}

export function useGetMeetupPreview(slugId: MeetupSelectedSet['slugId']){
  const graphqlClient = useGraphqlClient()
  return useQuery(getMeetupPreviewQuery(slugId, graphqlClient))
}

export function useStreamMeetup(slugId: MeetupSelectedSet['slugId']){
  const graphqlClient = useGraphqlClient()
  return useSuspenseQuery(getMeetupQuery(slugId, graphqlClient))
}