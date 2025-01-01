// swiftlint:disable all
import Amplify
import Foundation

extension RecentlyPlayedChild {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case lastPlayedAt
    case playbackPercentage
    case entityId
    case completeTime
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let recentlyPlayedChild = RecentlyPlayedChild.keys
    
    model.listPluralName = "RecentlyPlayedChildren"
    model.syncPluralName = "RecentlyPlayedChildren"
    
    model.fields(
      .field(recentlyPlayedChild.lastPlayedAt, is: .required, ofType: .dateTime),
      .field(recentlyPlayedChild.playbackPercentage, is: .required, ofType: .double),
      .field(recentlyPlayedChild.entityId, is: .optional, ofType: .string),
      .field(recentlyPlayedChild.completeTime, is: .optional, ofType: .dateTime)
    )
    }
}