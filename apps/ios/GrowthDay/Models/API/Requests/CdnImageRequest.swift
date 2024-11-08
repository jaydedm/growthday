import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    
    static func createCdnImage(
        filename: String,
        partitionId: String
    ) async -> GraphQLRequest<CdnAssetUploadResponse> {
        let operationName = "createCdnImage"
        let document = """
        mutation CreateCdnImage($filename: String!, $partitionId: String!) {
          \(operationName)(filename: $filename, partitionId: $partitionId) {
            cdnUrl
            id
            uploadUrl
            uploadUrlExpiration
            uploadUrlRequestMethod
          }
        }
        """
        
        return GraphQLRequest<CdnAssetUploadResponse>(
            document: document,
            variables: [
                "filename": filename,
                "partitionId": partitionId
            ],
            responseType: CdnAssetUploadResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func deleteCdnImage(
        id: String
    ) async -> GraphQLRequest<DeleteCdnImageResponse> {
        let operationName = "deleteCdnImage"
        let document = """
        mutation DeleteCdnImage($id: String!) {
           \(operationName)(id: $id) {
             id
           }
        }        
        """
        
        return GraphQLRequest<DeleteCdnImageResponse>(
            document: document,
            variables: [
                "id": id
            ],
            responseType: DeleteCdnImageResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    
}


struct DeleteCdnImageResponse: Codable, Model {
    var id: String
}

