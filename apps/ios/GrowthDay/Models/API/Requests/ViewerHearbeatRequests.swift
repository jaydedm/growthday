import Foundation
import AWSPluginsCore
import Amplify


extension GraphQLRequest {
    static func sendViewHeartbeat(
        entityId: String,
        sessionId: String? = nil
    ) -> GraphQLRequest<SendViewHeartbeatReturnType> {

        let operationName = "sendViewHeartbeat"
        let document = """
        mutation SendViewHeartbeat($entityId: ID!, $sessionId: ID) {
            \(operationName)(entityId: $entityId, sessionId: $sessionId) {
                heartbeatCount
                sessionId
                updatedAt
            }
        }
        """

        var input: [String: Any] = [
            "entityId": entityId
        ]
        if sessionId != nil{
            input["sessionId"] = sessionId
        }

        return GraphQLRequest<SendViewHeartbeatReturnType>(
            document: document,
            variables: input,
            responseType: SendViewHeartbeatReturnType.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

