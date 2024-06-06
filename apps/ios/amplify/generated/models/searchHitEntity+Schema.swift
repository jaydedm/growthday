// swiftlint:disable all
import Amplify
import Foundation

extension searchHitEntity {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case _index
    case _id
    case _score
    case _source
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let searchHitEntity = searchHitEntity.keys
    
    model.listPluralName = "searchHitEntities"
    model.syncPluralName = "searchHitEntities"
    
    model.fields(
      .field(searchHitEntity._index, is: .optional, ofType: .string),
      .field(searchHitEntity._id, is: .optional, ofType: .string),
      .field(searchHitEntity._score, is: .optional, ofType: .double),
      .field(searchHitEntity._source, is: .optional, ofType: .embedded(type: SearchHitEntity_source.self))
    )
    }
}