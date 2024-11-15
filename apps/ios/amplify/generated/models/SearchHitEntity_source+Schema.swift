// swiftlint:disable all
import Amplify
import Foundation

extension SearchHitEntity_source {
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
    let searchHitEntity_source = SearchHitEntity_source.keys
    
    model.listPluralName = "SearchHitEntity_sources"
    model.syncPluralName = "SearchHitEntity_sources"
    
    model.fields(
      .field(searchHitEntity_source.createdAt, is: .optional, ofType: .dateTime),
      .field(searchHitEntity_source.images, is: .optional, ofType: .embeddedCollection(of: EntityImage.self)),
      .field(searchHitEntity_source.id, is: .required, ofType: .string),
      .field(searchHitEntity_source.visibility, is: .optional, ofType: .enum(type: EntityVisibility.self)),
      .field(searchHitEntity_source.entityType, is: .required, ofType: .enum(type: EntityType.self)),
      .field(searchHitEntity_source.rootEntityId, is: .optional, ofType: .string),
      .field(searchHitEntity_source.description, is: .optional, ofType: .string),
      .field(searchHitEntity_source.liveState, is: .optional, ofType: .enum(type: EntityLiveState.self)),
      .field(searchHitEntity_source.startTime, is: .optional, ofType: .dateTime),
      .field(searchHitEntity_source.duration, is: .optional, ofType: .double),
      .field(searchHitEntity_source.title, is: .required, ofType: .string),
      .field(searchHitEntity_source.parentId, is: .optional, ofType: .string),
      .field(searchHitEntity_source.order, is: .optional, ofType: .int),
      .field(searchHitEntity_source.updatedAt, is: .optional, ofType: .dateTime),
      .field(searchHitEntity_source.publishAt, is: .optional, ofType: .date),
      .field(searchHitEntity_source.validUntil, is: .optional, ofType: .dateTime),
      .field(searchHitEntity_source.redirectId, is: .optional, ofType: .string),
      .field(searchHitEntity_source.tags, is: .optional, ofType: .embeddedCollection(of: String.self)),
      .field(searchHitEntity_source.requiredEntitlements, is: .optional, ofType: .embeddedCollection(of: String.self)),
      .field(searchHitEntity_source.enforceEntitlementsAt, is: .optional, ofType: .int)
    )
    }
}