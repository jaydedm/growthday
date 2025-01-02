import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func searchMeetup(
        query: String,
        visibility: [EntityVisibility],
        liveState: [MeetupLiveState]? = nil,
        hosting: Bool? = false,
        from: Int? = 0,
        size: Int? = 10,
        sortDirection: String? = "desc",
        sortField: String? = "createdAt"
    ) -> GraphQLRequest<[Meetup]> {
        let operationName = "searchMeetups"
        let document = """

        query ($query: String, $liveState: [String], $hosting: Boolean, $sortField: String, $sortDirection: SearchMeetupsSortDirection, $from: Int, $size: Int, $visibility: [String]) {
         \(operationName)(
            query: $query
            liveState: $liveState
            hosting: $hosting
            sortField: $sortField
            sortDirection: $sortDirection
            from: $from
            size: $size
            visibility: $visibility
          ) {
            agenda
            createdAt
            duration
            liveState
            owner
            roomUrl
            slugId
            startTime
            title
            updatedAt
            visibility
            hostReferralId
            endTime
            author {
              publicProfileId
              owner
              displayName
              profileImage {
                height
                cdnId
                url
                width
              }
            }
            rsvpCount
            thumbnail {
              height
              url
              width
            }
          }
        }

        """

        var variables: [String: Any] = [
            "query": query,
            "from": from as Any,
            "size": size as Any,
            "sortDirection": sortDirection as Any,
            "sortField": sortField as Any,
            "visibility": visibility.map({val in val.rawValue}) as Any
        ]

        if let liveState {
            variables["liveState"] = liveState.map{item in item.rawValue.trim()}
        }

        if hosting ?? false {
            variables["hosting"] = true
        }

        return GraphQLRequest<[Meetup]>(
            document: document,
            variables: variables,
            responseType: [Meetup].self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }


    static func getMeetup(id: String) -> GraphQLRequest<Meetup> {
        let document = """
            query GetMeetup($slugId: ID!) {
              getMeetup(slugId: $slugId) {
                   agenda
                   createdAt
                   duration
                   liveState
                   owner
                   roomUrl
                   slugId
                   startTime
                   title
                   updatedAt
                   visibility
                   hostReferralId
                   endTime
                   author {
                     publicProfileId
                     owner
                     displayName
                     profileImage {
                        height
                        cdnId
                        url
                        width
                     }
                   }
                   rsvpCount
                   thumbnail {
                     height
                     url
                     width
                   }
              }
            }
        """

        return GraphQLRequest<Meetup>(
            document: document,
            variables: ["slugId": id],
            responseType: Meetup.self,
            decodePath: "getMeetup",
            authMode: AWSAuthorizationType.amazonCognitoUserPools

        )
    }

    static func onMeetupUpdateSubscription(id: String) -> GraphQLRequest<MeetupLiveStateResponse> {
        let operationName = "onUpdateMeetup"
        let document = """
            subscription OnUpdateMeetupSubscription($slugId: ID!) {
                      \(operationName)(filter: {slugId: {eq: $slugId}}) {
                           slugId
                           liveState
                           
                      }
                    }
        """
        
        return GraphQLRequest<MeetupLiveStateResponse>(
            document: document,
            variables: ["slugId": id],
            responseType: MeetupLiveStateResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }


    static func startMeetup(id: String) -> GraphQLRequest<StartMeetupResponse> {
        let operationName = "startMeetup"
        let document = """
        mutation startMeetup($slugId: String!) {
            \(operationName)(slugId: $slugId) {
                url
                token
            }
        }
        """
        return GraphQLRequest<StartMeetupResponse>(
            document: document,
            variables: ["slugId": id],
            responseType: StartMeetupResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }


    static func joinMeetup(id: String) -> GraphQLRequest<JoinMeetupResponse> {
        let operationName = "joinMeetup"
        let document = """
        mutation joinMeetup($slugId: String!) {
            \(operationName)(slugId: $slugId) {
                token
            }
        }
        """
        return GraphQLRequest<JoinMeetupResponse>(
            document: document,
            variables: ["slugId": id],
            responseType: JoinMeetupResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func endMeetup(id: String) -> GraphQLRequest<MeetupLiveStateResponse> {
        let operationName = "updateMeetup"
        let document = """
               mutation UpdateMeetup($input: UpdateMeetupInput!) {
                   \(operationName)(input: $input) {
                       slugId
                       liveState
                   }
               }
               """
        let input: [String: Any] = [
            "slugId": id,
            "liveState": "ENDED"
            
        ]
        return GraphQLRequest<MeetupLiveStateResponse>(
            document: document,
            variables: ["input": input],
            responseType: MeetupLiveStateResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

}


struct MeetupLiveStateResponse: Codable, Model {
    var slugId: String
    var liveState: MeetupLiveState
}

