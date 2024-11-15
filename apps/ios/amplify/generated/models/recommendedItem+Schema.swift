// swiftlint:disable all
import Amplify
import Foundation

extension RecommendedItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case createdAt
    case images
    case id
    case visibility
    case entityType
    case rootEntityId
    case description
    case liveState
    case startTime
    case duration
    case title
    case parentId
    case order
    case updatedAt
    case publishAt
    case validUntil
    case redirectId
    case tags
    case requiredEntitlements
    case enforceEntitlementsAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let recommendedItem = RecommendedItem.keys
    
    model.listPluralName = "RecommendedItems"
    model.syncPluralName = "RecommendedItems"
    
    model.fields(
      .field(recommendedItem.createdAt, is: .optional, ofType: .dateTime),
      .field(recommendedItem.images, is: .optional, ofType: .embeddedCollection(of: EntityImage.self)),
      .field(recommendedItem.id, is: .required, ofType: .string),
      .field(recommendedItem.visibility, is: .optional, ofType: .enum(type: EntityVisibility.self)),
      .field(recommendedItem.entityType, is: .required, ofType: .enum(type: EntityType.self)),
      .field(recommendedItem.rootEntityId, is: .optional, ofType: .string),
      .field(recommendedItem.description, is: .optional, ofType: .string),
      .field(recommendedItem.liveState, is: .optional, ofType: .enum(type: EntityLiveState.self)),
      .field(recommendedItem.startTime, is: .optional, ofType: .dateTime),
      .field(recommendedItem.duration, is: .optional, ofType: .double),
      .field(recommendedItem.title, is: .required, ofType: .string),
      .field(recommendedItem.parentId, is: .optional, ofType: .string),
      .field(recommendedItem.order, is: .optional, ofType: .int),
      .field(recommendedItem.updatedAt, is: .optional, ofType: .dateTime),
      .field(recommendedItem.publishAt, is: .optional, ofType: .date),
      .field(recommendedItem.validUntil, is: .optional, ofType: .dateTime),
      .field(recommendedItem.redirectId, is: .optional, ofType: .string),
      .field(recommendedItem.tags, is: .optional, ofType: .embeddedCollection(of: String.self)),
      .field(recommendedItem.requiredEntitlements, is: .optional, ofType: .embeddedCollection(of: String.self)),
      .field(recommendedItem.enforceEntitlementsAt, is: .optional, ofType: .int)
    )
    }
}