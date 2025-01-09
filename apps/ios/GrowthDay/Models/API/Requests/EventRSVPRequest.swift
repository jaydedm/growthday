import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getEventRsvp(owner: String, parentId: String) -> GraphQLRequest<EventRsvp> {
        let operationName = "getEventRsvp"
        let document = """
            query ($owner: String!, $parentId: ID!) {
            \(operationName)(owner: $owner, parentId: $parentId) {
                createdAt
                parentId
                owner
                userProfileId
                socialProofId
                eventStartTime
            }
        }
        """
        let variables = ["owner": owner, "parentId": parentId]

        return GraphQLRequest<EventRsvp>(
            document: document,
            variables: variables,
            responseType: EventRsvp.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt(
        parentType: EventRsvpParentType,
        sortDirection: String? = "ASC",
        limit: Int? = 10,
        nextToken: String?
    ) async -> GraphQLRequest<Items<EventRsvp>> {
        let user = await AuthSessionModel.getCurrentUser()

        let operationName = "listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt"
        let document = """
        query ($owner: String!, $parentTypeEventStartTimeCreatedAt: ModelEventRsvpEventRsvpsByOwnerAndParentTypeAndEventStartTimeAndCreatedAtCompositeKeyConditionInput, $sortDirection: ModelSortDirection, $limit: Int, $nextToken: String, $filter: ModelEventRsvpFilterInput) {
          \(operationName)(
            owner: $owner,
            parentTypeEventStartTimeCreatedAt: $parentTypeEventStartTimeCreatedAt,
            sortDirection: $sortDirection,
            limit: $limit,
            nextToken: $nextToken,
            filter: $filter
          ) {
            items {
              meetupId
              createdAt
              parentId
              owner
              userProfileId
              socialProofId
              eventStartTime
              meetup {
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
            nextToken
          }
        }
        """

        let variables: [String: Any] = [
            "owner": "\(user?.userId ?? "")",
            "parentTypeEventStartTimeCreatedAt": [
                "ge": [
                    "parentType": parentType.rawValue,
                    "eventStartTime": ISO8601DateFormatter().string(from: Date().addingTimeInterval(-3600)),
                    "createdAt": ""
                ]
            ],
            "sortDirection": sortDirection as Any,
            "limit": limit as Any,
            "nextToken": nextToken as Any,
            "filter": [
                "parentType": ["eq": parentType.rawValue]
            ]
        ]

        return GraphQLRequest<Items<EventRsvp>>(
            document: document,
            variables: variables,
            responseType: Items<EventRsvp>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func listEventRsvpByOwnerAndParentType(
        parentType: EventRsvpParentType,
        sortDirection: String? = "DESC",
        limit: Int? = 10,
        nextToken: String?
    ) async -> GraphQLRequest<Items<EventRsvp>> {
        let user = await AuthSessionModel.getCurrentUser()

        let operationName = "listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt"
            let document = """
            query ($owner: String!, $sortDirection: ModelSortDirection, $limit: Int, $nextToken: String) {
              \(operationName)(
                owner: $owner,
                sortDirection: $sortDirection,
                limit: $limit,
                nextToken: $nextToken
              ) {
                items {
                  meetupId
                  createdAt
                  parentId
                  owner
                  userProfileId
                  socialProofId
                  eventStartTime
                  meetup {
                    agenda
                    createdAt
                    duration
                    liveState
                    owner
                    roomUrl
                    id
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
                nextToken
              }
            }
            """

        let variables: [String: Any] = [
            "parentType": parentType as Any,
            "owner":  "\(user?.userId ?? "")" as Any,
            "sortDirection": sortDirection as Any,
            "limit": limit as Any,
            "nextToken": nextToken as Any
        ]

        return GraphQLRequest<Items<EventRsvp>>(
            document: document,
            variables: variables,
            responseType: Items<EventRsvp>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func createEventRsvp(
        parentId: String,
        owner: String,
        createdAt: String,
        parentType: String,
        userProfileId: String,
        eventStartTime: String,
        socialProofId: String? = nil,
        meetupId: String? = nil
    ) -> GraphQLRequest<EventRsvp> {

        let operationName = "createEventRsvp"
        let document = """
        mutation CreateEventRsvp($input: CreateEventRsvpInput!) {
            \(operationName)(input: $input) {
                owner
                parentId
                parentType
                createdAt
                updatedAt
                eventStartTime
            }
        }
        """

        var input: [String: Any] = [
            "parentId": parentId,
            "owner": owner,
            "createdAt": createdAt,
            "parentType": parentType,
            "userProfileId": userProfileId,
            "eventStartTime": eventStartTime
        ]

        if socialProofId != nil {
            input["socialProofId"] = socialProofId
        }
        if meetupId != nil {
            input["meetupId"] = meetupId
        }
        return GraphQLRequest<EventRsvp>(
            document: document,
            variables: ["input": input],
            responseType: EventRsvp.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func deleteEventRsvp(
        parentId: String,
        owner: String
    ) -> GraphQLRequest<EventRsvp> {

        let operationName = "deleteEventRsvp"
        let document = """
        mutation DeleteEventRsvp($input: DeleteEventRsvpInput!) {
            \(operationName)(input: $input) {
                    parentId
                    owner
            }
        }
        """

        let input: [String: Any] = [
            "parentId": parentId,
            "owner": owner
        ]

        return GraphQLRequest<EventRsvp>(
            document: document,
            variables: ["input": input],
            responseType: EventRsvp.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

}
