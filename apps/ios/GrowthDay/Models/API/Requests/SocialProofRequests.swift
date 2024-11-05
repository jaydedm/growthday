import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func onSocialProofUpdate(_ parentId: String) -> GraphQLRequest<SocialProof> {
        let operationName = "onUpdateSocialProof"
        let document = """
            subscription onUpdateSocialProof {
              \(operationName)(filter: {parentId: {beginsWith: "\(parentId)"}}) {
                version
                sharesCount
                parentId
                owner
                likesCount
                commentsCount
                viewerCount
              }
            }
        """

        return GraphQLRequest<SocialProof>(
            document: document,
            responseType: SocialProof.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
