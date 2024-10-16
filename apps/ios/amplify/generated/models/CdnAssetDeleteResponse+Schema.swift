// swiftlint:disable all
import Amplify
import Foundation

extension CdnAssetDeleteResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let cdnAssetDeleteResponse = CdnAssetDeleteResponse.keys
    
    model.listPluralName = "CdnAssetDeleteResponses"
    model.syncPluralName = "CdnAssetDeleteResponses"
    
    model.fields(
      .field(cdnAssetDeleteResponse.id, is: .required, ofType: .string)
    )
    }
}