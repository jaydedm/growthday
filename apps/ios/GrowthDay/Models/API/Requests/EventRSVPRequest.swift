import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getEventRSVP(owner: String, entityId: String) -> GraphQLRequest<EventRSVP> {
        let operationName = "getEventRSVP"
        let document = """
            query ($owner: String!, $entityId: ID!) {
            \(operationName)(owner: $owner, entityId: $entityId) {
                createdAt
                entityId
                owner
                userProfileId
                socialProofId
            }
        }
        """
        let variables = ["owner": owner, "entityId": entityId]
        
        return GraphQLRequest<EventRSVP>(
            document: document,
            variables: variables,
            responseType: EventRSVP.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
}
