// swiftlint:disable all
import Amplify
import Foundation

extension OfferingFeature {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case title
    case icon
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let offeringFeature = OfferingFeature.keys
    
    model.listPluralName = "OfferingFeatures"
    model.syncPluralName = "OfferingFeatures"
    
    model.fields(
      .field(offeringFeature.title, is: .required, ofType: .string),
      .field(offeringFeature.icon, is: .optional, ofType: .enum(type: OfferingFeatureIcon.self))
    )
    }
}