// swiftlint:disable all
import Amplify
import Foundation

extension PlaybackMedia {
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
    let playbackMedia = PlaybackMedia.keys
    
    model.listPluralName = "PlaybackMedias"
    model.syncPluralName = "PlaybackMedias"
    
    model.fields(
      .field(playbackMedia.src, is: .required, ofType: .string),
      .field(playbackMedia.poster, is: .optional, ofType: .string),
      .field(playbackMedia.thumbPreview, is: .optional, ofType: .embedded(type: ThumbPreview.self)),
      .field(playbackMedia.tracks, is: .optional, ofType: .embeddedCollection(of: Track.self))
    )
    }
}