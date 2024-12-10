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
                createdAt
                updatedAt
                attributes {
                    surveyInterests
                    intents
                    surveyCustCategory
                }
                badges {
                    chpc
                    growthday
                    ultra
                }
                cover {
                    cdnId
                    height
                    url
                    width
                }
                publicProfileId
                profileImage {
                    cdnId
                    height
                    url
                    width
                }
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
                totalCoinsCount
                createdAt
                updatedAt
                attributes {
                    surveyInterests
                    intents
                    surveyCustCategory
                }
                badges {
                    chpc
                    growthday
                    ultra
                }
                cover {
                    cdnId
                    height
                    url
                    width
                }
                publicProfileId
                profileImage {
                    cdnId
                    height
                    url
                    width
                }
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
    
    static func updateUserProfile(profile: UserProfile) async -> GraphQLRequest<UserProfile>? {
        let owner = await AuthSessionModel.getCurrentUser()
        
        let operationName = "updateUserProfile"
        let document = """
             mutation MyMutation($input: UpdateUserProfileInput!) {
               updateUserProfile(input: $input) {
                 attributes {
                   intents
                   surveyCustCategory
                   surveyInterests
                 }
                 badges {
                   chpc
                   growthday
                   ultra
                 }
                 bio
                 displayName
                 totalCoinsCount
                 socialMediaLinks {
                   x
                   website
                   linkedin
                   instagram
                   facebook
                 }
                 publicProfileId
                 cover {
                   url
                 }
                 owner
               }
             }
         """
        
        var input: Any? = nil
        
        do {
            let data = try JSONEncoder().encode(UserProfileInput(from: profile))
            input = try JSONSerialization.jsonObject(with: data, options: [])
        } catch {
            print("Error updating User Profile: \(error.localizedDescription)")
            return nil
        }
        
        return GraphQLRequest<UserProfile>(
            document: document,
            variables: ["input": input as Any],
            responseType: UserProfile.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

struct UserProfileInput: Encodable {
    let owner: String
    let attributes: UserAttributes?
    let displayName: String?
    
    init(from userProfile: UserProfile) {
        self.owner = userProfile.owner
        self.attributes = userProfile.attributes
        self.displayName = userProfile.displayName
    }
}
