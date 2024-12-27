import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    /// Request to get a specific course certificate
    static func getCourseCertificate(entityId: String) async -> GraphQLRequest<CourseCertificate> {
        let operationName = "getCourseCertificate"
        let user = await AuthSessionModel.getCurrentUser()

        let document = """
        query ($entityId: String!, $owner: String!) {
          \(operationName)(entityId: $entityId, owner: $owner) {
            createdAt
            image {
              cdnId
              height
              url
              width
            }
            entityId
            owner
          }
        }
        """
        let variables: [String: Any] = [
            "entityId": entityId,
            "owner": "\(user?.userId ?? "")"
        ]
        
        return GraphQLRequest<CourseCertificate>(
            document: document,
            variables: variables,
            responseType: CourseCertificate.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    /// Request to list course certificates by owner
    static func listCourseCertificateByOwner(
        limit: Int? = 10,
        nextToken: String? = nil
    ) async -> GraphQLRequest<Items<CourseCertificate>> {
        let operationName = "listCourseCertificateByOwner"
        let user = await AuthSessionModel.getCurrentUser()

        let document = """
        query ($owner: String!, $limit: Int, $nextToken: String) {
          \(operationName)(owner: $owner, limit: $limit, nextToken: $nextToken) {
            items {
              createdAt
              entityId
              owner
              updatedAt
              image {
                cdnId
                height
                url
                width
              }
            }
            nextToken
          }
        }
        """
        let variables: [String: Any] = [
            "owner": "\(user?.userId ?? "")",
            "limit": limit as Any,
            "nextToken": nextToken as Any
        ]
        
        return GraphQLRequest<Items<CourseCertificate>>(
            document: document,
            variables: variables,
            responseType: Items<CourseCertificate>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    /// Mutation to generate a course certificate
    static func generateCourseCertificate(entityId: String, fullName: String) -> GraphQLRequest<CourseCertificate> {
        let document = """
        mutation GenerateCourseCertificate($entityId: String!, $fullName: String!) {
          generateCourseCertificate(entityId: $entityId, fullName: $fullName) {
            entityId
            owner
            image {
              cdnId
              height
              url
              width
            }
            createdAt
          }
        }
        """
        
        return GraphQLRequest<CourseCertificate>(
            document: document,
            variables: [
                "entityId": entityId,
                "fullName": fullName
            ],
            responseType: CourseCertificate.self,
            decodePath: "generateCourseCertificate",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
