import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    /// Query extension to fetch the entity note.
    static func getNote(entityId: String) -> GraphQLRequest<Items<Note>> {
        let operationName = "listNoteByEntityIdAndEntityPosition"
        var document: String {
          """
              query GetNote($entityId: ID!) {
                listNoteByEntityIdAndEntityPosition(entityId: $entityId) {
                  items {
                    id
                    content
                    entityId
                    entityType
                    entityPosition
                    pinned
                  }
                }
              }
          """
        }
        return GraphQLRequest<Items<Note>>(
            document: document,
            variables: ["entityId": entityId],
            responseType: Items<Note>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools

        )
    }
}
