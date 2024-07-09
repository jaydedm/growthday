import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listEntityLikeByEntityIdAndUserProfileId(_ parentId: String) async -> GraphQLRequest<Items<EntityLike>> {
        let userId = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listEntityLikeByEntityIdAndUserProfileId"
        let document = """
            query ListEntityLikes {
              \(operationName)(entityId: "\(parentId)", userProfileId: {beginsWith: "\(userId)"}) {
                items {
                  userProfileId
                  updatedAt
                  owner
                  id
                  entityId
                  createdAt
                }
              }
            }
        """
        
        return GraphQLRequest<Items<EntityLike>>(
            document: document,
            responseType: Items<EntityLike>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func deleteEntityLike(id: String) -> GraphQLRequest<EntityLike> {
        let operationName = "deleteEntityLike"
        let document = """
            mutation DeleteEntityLike {
              \(operationName)(input: {id: "\(id)"}) {
                id
              }
            }
        """
        
        return GraphQLRequest<EntityLike>(
            document: document,
            responseType: EntityLike.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
