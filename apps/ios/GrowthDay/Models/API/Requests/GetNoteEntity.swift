import Foundation
import Amplify

extension GraphQLRequest {
    static func getNoteEntity(id: String) -> GraphQLRequest<NoteEntity> {
        let document = """
            query MyQuery($slugId: ID!) {
              getEntity(slugId: $slugId) {
                entityType
                rootSlugId
                slugId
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
            variables: ["slugId": id],
            responseType: NoteEntity.self,
            decodePath: "getEntity"
        )
    }
}
struct NoteEntity: Codable {
    var entityType: EntityType
    var rootSlugId: String?
    var slugId: String
    var title: String
    var images: [EntityImage?]?
}



