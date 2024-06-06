// swiftlint:disable all
import Amplify
import Foundation

extension PlaybackMediaResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case src
    case poster
    case thumbPreview
    case tracks
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let playbackMediaResponse = PlaybackMediaResponse.keys
    
    model.listPluralName = "PlaybackMediaResponses"
    model.syncPluralName = "PlaybackMediaResponses"
    
    model.fields(
      .field(playbackMediaResponse.src, is: .required, ofType: .string),
      .field(playbackMediaResponse.poster, is: .optional, ofType: .string),
      .field(playbackMediaResponse.thumbPreview, is: .optional, ofType: .embedded(type: ThumbPreview.self)),
      .field(playbackMediaResponse.tracks, is: .optional, ofType: .embeddedCollection(of: Track.self))
    )
    }
}