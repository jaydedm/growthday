import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {

    // Request for Fetching User Profile
    static func getUserProfile(owner: String) -> GraphQLRequest<UserProfile> {
        let operationName = "getUserProfile"
        let document = """
        query GetUserProfile($owner: String!) {
            getUserProfile(owner: $owner) {
                owner
                displayName
                bio
                totalCoinsCount
                profileImage {
                    height
                    width
                    url
                    cdnId
                }
                cover {
                    height
                    width
                    url
                    cdnId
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

    static func getUserProfileByPublicProfileId(publicProfileId: String) -> GraphQLRequest<Items<UserProfile>> {
         let operationName = "listUserProfileByPublicProfileId"
         let document = """
         query ($publicProfileId: String!) {
           \(operationName)(
             publicProfileId: $publicProfileId
             limit: 1
           ) {
             items {
               owner
               displayName
               bio
               profileImage {
                   height
                   width
                   url
                   cdnId
               }
               cover {
                   height
                   width
                   url
                   cdnId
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
         }
         """


         return GraphQLRequest<Items<UserProfile>>(
             document: document,
             variables: ["publicProfileId": publicProfileId],
             responseType: Items<UserProfile>.self,
             decodePath: operationName,
             authMode: AWSAuthorizationType.amazonCognitoUserPools
         )
     }

}
