import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getPlaybackMedia(locator: String, assetType: AssetType) -> GraphQLRequest<PlaybackMedia> {
        let operation = "getPlaybackMedia"
        let document = """
            query GetPlaybackMedia($locator: String!, $assetType: String!) {
              \(operation)(assetType: $assetType, locator: $locator) {
                src
                poster
                tracks {
                  src
                  content
                  trackType
                  kind
                  isDefault
                  lang
                  label
                }
              }
            }
        """

        return GraphQLRequest<PlaybackMedia>(
            document: document,
            variables: ["locator": locator, "assetType": assetType.rawValue],
            responseType: PlaybackMedia.self,
            decodePath: operation,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
