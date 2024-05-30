import Foundation
import Amplify

extension GraphQLRequest {
    static func getPlaybackMedia(locator: String, assetType: String?) -> GraphQLRequest<PlaybackMediaResponse> {
        let _assetType = assetType ?? "WISTIA_ID"
        let document = """
            query GetPlaybackMedia($assetType: String, $locator: String) {
              getPlaybackMedia(assetType: $assetType, locator: $locator) {
                src
                poster
              }
            }
        """
            
        return GraphQLRequest<PlaybackMediaResponse>(
            document: document,
            variables: ["locator": locator, "assetType": _assetType],
            responseType: PlaybackMediaResponse.self
        )
    }
}
