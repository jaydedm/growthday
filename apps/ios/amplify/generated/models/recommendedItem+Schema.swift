// swiftlint:disable all
import Amplify
import Foundation

extension RecommendedItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case createdAt
    case images
    case slugId
    case visibility
    case entityType
    case rootSlugId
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
      .field(recommendedItem.slugId, is: .optional, ofType: .string),
      .field(recommendedItem.visibility, is: .optional, ofType: .string),
      .field(recommendedItem.entityType, is: .optional, ofType: .string),
      .field(recommendedItem.rootSlugId, is: .optional, ofType: .string),
      .field(recommendedItem.description, is: .optional, ofType: .string),
      .field(recommendedItem.liveState, is: .optional, ofType: .enum(type: EntityLiveState.self)),
      .field(recommendedItem.startTime, is: .optional, ofType: .dateTime),
      .field(recommendedItem.duration, is: .optional, ofType: .double),
      .field(recommendedItem.title, is: .optional, ofType: .string),
      .field(recommendedItem.parentId, is: .optional, ofType: .string),
      .field(recommendedItem.order, is: .optional, ofType: .int),
      .field(recommendedItem.updatedAt, is: .optional, ofType: .dateTime),
      .field(recommendedItem.publishAt, is: .optional, ofType: .date),
      .field(recommendedItem.validUntil, is: .optional, ofType: .dateTime),
      .field(recommendedItem.redirectId, is: .optional, ofType: .string)
    )
    }
}