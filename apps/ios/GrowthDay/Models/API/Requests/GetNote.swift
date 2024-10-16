import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    /// Query extension to fetch the entity note with entity position.
    static func getNote(parentId: String, entityPosition: Int) -> GraphQLRequest<Items<Note>> {
        let operationName = "listNoteByParentIdAndEntityPosition"
        var document: String {
            """
            query GetNote($parentId: ID!, $entityPosition: Int!) {
                listNoteByParentIdAndEntityPosition(parentId: $parentId, entityPosition: {eq: $entityPosition}) {
                    items {
                        id
                        content
                        parentId
                        parentType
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
                "parentId": parentId,
                "entityPosition": entityPosition
            ],
            responseType: Items<Note>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
