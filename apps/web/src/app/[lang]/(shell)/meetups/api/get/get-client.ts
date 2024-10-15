import { useQuery } from "@tanstack/react-query";
import { getMeetupQuery, MeetupSelectedSet } from "./query-options";
import { useGraphqlClient } from "@/libs/amplify/client";

export function useGetMeetup(slugId: MeetupSelectedSet['slugId']){
  const graphqlClient = useGraphqlClient()
  return useQuery(getMeetupQuery(slugId, graphqlClient))
}