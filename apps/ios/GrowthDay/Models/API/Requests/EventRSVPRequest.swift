import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getEventRSVP(owner: String, parentId: String) -> GraphQLRequest<EventRSVP> {
        let operationName = "getEventRSVP"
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

        return GraphQLRequest<EventRSVP>(
            document: document,
            variables: variables,
            responseType: EventRSVP.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func createEventRSVP(
        parentId: String,
        owner: String,
        createdAt: String,
        parentType: String,
        socialProofId: String,
        userProfileId: String
    ) -> GraphQLRequest<EventRSVP> {

        let operationName = "createEventRSVP"
        let document = """
        mutation CreateEventRSVP($input: CreateEventRSVPInput!) {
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

        return GraphQLRequest<EventRSVP>(
            document: document,
            variables: ["input": input],
            responseType: EventRSVP.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func deleteEventRSVP(
        parentId: String,
        owner: String
    ) -> GraphQLRequest<EventRSVP> {

        let operationName = "deleteEventRSVP"
        let document = """
        mutation DeleteEventRSVP($input: DeleteEventRSVPInput!) {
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

        return GraphQLRequest<EventRSVP>(
            document: document,
            variables: ["input": input],
            responseType: EventRSVP.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

}
