// swiftlint:disable all
import Amplify
import Foundation

extension CompleteProfileReturnType {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case given_name
    case family_name
    case name
    case phone_number
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let completeProfileReturnType = CompleteProfileReturnType.keys
    
    model.listPluralName = "CompleteProfileReturnTypes"
    model.syncPluralName = "CompleteProfileReturnTypes"
    
    model.fields(
      .field(completeProfileReturnType.given_name, is: .optional, ofType: .string),
      .field(completeProfileReturnType.family_name, is: .optional, ofType: .string),
      .field(completeProfileReturnType.name, is: .optional, ofType: .string),
      .field(completeProfileReturnType.phone_number, is: .optional, ofType: .string)
    )
    }
}