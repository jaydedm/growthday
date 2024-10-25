import Foundation
import Amplify

extension GraphQLRequest {
    static func getNoteEntity(id: String) -> GraphQLRequest<NoteEntity> {
        let operationName = "getEntity"

        let document = """
            query GetEntity($id: ID!) {
              \(operationName)(id: $id) {
                entityType
                rootEntityId
                id
                title
                images {
                  url
                  imageType
                }
              }
            }
        """
            
        return GraphQLRequest<NoteEntity>(
            document: document,
            variables: ["id": id],
            responseType: NoteEntity.self,
            decodePath: operationName
        )
    }
}
struct NoteEntity: Codable {
    var entityType: EntityType
    var rootEntityId: String?
    var id: String
    var title: String
    var images: [EntityImage?]?
}



