import Foundation
import Amplify

extension GraphQLRequest {
    static func getNoteEntity(id: String) -> GraphQLRequest<NoteEntity> {
        let document = """
            query MyQuery($id: ID!) {
              getEntity(id: $id) {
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
            decodePath: "getEntity"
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



