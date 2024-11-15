import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getDelphiToken() -> GraphQLRequest<DelphiTokenResponse> {
        let document = """
            query GetDelphiToken {
              getDelphiJWT {
                token
              }
            }
        """

        return GraphQLRequest<DelphiTokenResponse>(
            document: document,
            responseType: DelphiTokenResponse.self,
            decodePath: "getDelphiJWT",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

struct DelphiTokenResponse: Codable {
    var token: String
}

