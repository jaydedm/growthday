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
          createCdnImage(filename: $filename, partitionId: $partitionId) {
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


}

