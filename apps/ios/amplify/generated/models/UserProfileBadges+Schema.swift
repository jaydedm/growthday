// swiftlint:disable all
import Amplify
import Foundation

extension UserProfileBadges {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case growthday
    case ultra
    case chpc
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let userProfileBadges = UserProfileBadges.keys
    
    model.listPluralName = "UserProfileBadges"
    model.syncPluralName = "UserProfileBadges"
    
    model.fields(
      .field(userProfileBadges.growthday, is: .optional, ofType: .bool),
      .field(userProfileBadges.ultra, is: .optional, ofType: .bool),
      .field(userProfileBadges.chpc, is: .optional, ofType: .bool)
    )
    }
}