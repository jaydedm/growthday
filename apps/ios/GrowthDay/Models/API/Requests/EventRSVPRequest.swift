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

    static func createEventRsvp(
        parentId: String,
        owner: String,
        createdAt: String,
        parentType: String,
        socialProofId: String,
        userProfileId: String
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
            }
        }
        """

        let input: [String: Any] = [
            "parentId": parentId,
            "owner": owner,
            "createdAt": createdAt,
            "parentType": parentType,
            "socialProofId": socialProofId,
            "userProfileId": userProfileId
        ]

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
