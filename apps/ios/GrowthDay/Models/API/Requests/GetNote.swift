import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    /// Query extension to fetch the entity note with entity position.
    static func getNote(parentId: String, entityId: String) async -> GraphQLRequest<Note> {
        let operationName = "getNote"
        let user = await AuthSessionModel.getCurrentUser()

        var document: String {
            """
            query GetNote($parentId: ID!, $entityId: String!, $owner: String!,) {
                \(operationName)(parentId: $parentId, entityId: $entityId, owner: $owner) {
                        content
                        parentId
                        parentType
                        entityId
                        entityType
                        pinnedState
                        createdAt
                        owner
                    
                }
              }
          """
        }
        return GraphQLRequest<Note>(
            document: document,
            variables: [
                "parentId": parentId,
                "entityId": entityId,
                "owner": "\(user?.userId ?? "")"
            ],
            responseType: Note.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
