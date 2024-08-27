import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    
    // Request for Fetching User Profile
    static func getUserProfile(owner: String) -> GraphQLRequest<UserProfile> {
        let operationName = "getUserProfile"
        let document = """
        query ($owner: String!) {
            \(operationName)(owner: $owner) {
                owner
                displayName
                bio
                profileImage {
                    height
                    width
                    s3Key
                }
                cover {
                    height
                    width
                    s3Key
                }
                publicProfileId
                socialMediaLinks {
                    x
                    linkedin
                    facebook
                    instagram
                    website
                }
                createdAt
                updatedAt
            }
        }
        """
        let variables = ["owner": owner]
        
        return GraphQLRequest<UserProfile>(
            document: document,
            variables: variables,
            responseType: UserProfile.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
}
