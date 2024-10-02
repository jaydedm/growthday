import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func listMeetups(nextToken: String?) -> GraphQLRequest<Items<Meetup>> {
        let document = """
            query ListMeetups($entityType: EntityType!, $nextToken: String = null) {
              listEntityByEntityTypeAndPublishAt(entityType: $entityType, sortDirection: DESC, limit: 20, nextToken: $nextToken) {
                nextToken
                items {
                    rootSlugId
                    entityType
                    slugId
                    title
                    duration
                    startTime
                    authorPublicProfileId
                    visibility
                    images {
                      url
                      imageType
                      height
                      width
                    }
                  
                }
              }
            }
        """
        
        return GraphQLRequest<Items<Meetup>>(
            document: document,
            variables: ["entityType": EntityType.meetup.rawValue, "nextToken": nextToken as Any],
            responseType: Items<Meetup>.self,
            decodePath: "listEntityByEntityTypeAndPublishAt"
        )
    }
    
    
}
