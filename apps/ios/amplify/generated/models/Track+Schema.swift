// swiftlint:disable all
import Amplify
import Foundation

extension Track {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case lang
    case label
    case src
    case content
    case trackType
    case kind
    case isDefault
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let track = Track.keys
    
    model.listPluralName = "Tracks"
    model.syncPluralName = "Tracks"
    
    model.fields(
      .field(track.lang, is: .required, ofType: .string),
      .field(track.label, is: .required, ofType: .string),
      .field(track.src, is: .optional, ofType: .string),
      .field(track.content, is: .optional, ofType: .string),
      .field(track.trackType, is: .optional, ofType: .string),
      .field(track.kind, is: .optional, ofType: .string),
      .field(track.isDefault, is: .optional, ofType: .bool)
    )
    }
}