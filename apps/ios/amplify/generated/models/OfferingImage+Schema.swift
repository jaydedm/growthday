// swiftlint:disable all
import Amplify
import Foundation

extension OfferingImage {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case height
    case width
    case url
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let offeringImage = OfferingImage.keys
    
    model.listPluralName = "OfferingImages"
    model.syncPluralName = "OfferingImages"
    
    model.fields(
      .field(offeringImage.height, is: .optional, ofType: .int),
      .field(offeringImage.width, is: .optional, ofType: .int),
      .field(offeringImage.url, is: .required, ofType: .string)
    )
    }
}