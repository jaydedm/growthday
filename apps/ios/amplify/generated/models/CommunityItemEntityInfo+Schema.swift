// swiftlint:disable all
import Amplify
import Foundation

extension CommunityItemEntityInfo {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case entityId
    case entityType
    case images
    case rootEntityId
    case description
    case liveState
    case startTime
    case duration
    case title
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let communityItemEntityInfo = CommunityItemEntityInfo.keys
    
    model.listPluralName = "CommunityItemEntityInfos"
    model.syncPluralName = "CommunityItemEntityInfos"
    
    model.fields(
      .field(communityItemEntityInfo.entityId, is: .optional, ofType: .string),
      .field(communityItemEntityInfo.entityType, is: .optional, ofType: .string),
      .field(communityItemEntityInfo.images, is: .optional, ofType: .embeddedCollection(of: EntityImage.self)),
      .field(communityItemEntityInfo.rootEntityId, is: .optional, ofType: .string),
      .field(communityItemEntityInfo.description, is: .optional, ofType: .string),
      .field(communityItemEntityInfo.liveState, is: .optional, ofType: .enum(type: EntityLiveState.self)),
      .field(communityItemEntityInfo.startTime, is: .optional, ofType: .dateTime),
      .field(communityItemEntityInfo.duration, is: .optional, ofType: .double),
      .field(communityItemEntityInfo.title, is: .optional, ofType: .string)
    )
    }
}