import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    /// Query extension to fetch the entity note with entity position.
    static func getNote(entityId: String, entityPosition: Int) -> GraphQLRequest<Items<Note>> {
        let operationName = "listNoteByEntityIdAndEntityPosition"
        var document: String {
            """
            query GetNote($entityId: ID!, $entityPosition: Int!) {
                listNoteByEntityIdAndEntityPosition(entityId: $entityId, entityPosition: {eq: $entityPosition}) {
                    items {
                        id
                        content
                        entityId
                        entityType
                        entityPosition
                        pinned
                        createdAt
                    }
                }
              }
          """
        }
        return GraphQLRequest<Items<Note>>(
            document: document,
            variables: [
                "entityId": entityId,
                "entityPosition": entityPosition
            ],
            responseType: Items<Note>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
