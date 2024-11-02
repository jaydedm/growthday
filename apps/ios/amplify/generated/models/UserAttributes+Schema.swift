// swiftlint:disable all
import Amplify
import Foundation

extension UserAttributes {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case intents
    case surveyCustCategory
    case surveyInterests
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let userAttributes = UserAttributes.keys
    
    model.listPluralName = "UserAttributes"
    model.syncPluralName = "UserAttributes"
    
    model.fields(
      .field(userAttributes.intents, is: .optional, ofType: .embeddedCollection(of: String.self)),
      .field(userAttributes.surveyCustCategory, is: .optional, ofType: .enum(type: UserAttributesSurveyCustCategory.self)),
      .field(userAttributes.surveyInterests, is: .optional, ofType: .embeddedCollection(of: String.self))
    )
    }
}