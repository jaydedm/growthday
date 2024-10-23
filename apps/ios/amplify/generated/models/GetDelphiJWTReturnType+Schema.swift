// swiftlint:disable all
import Amplify
import Foundation

extension GetDelphiJWTReturnType {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case token
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let getDelphiJWTReturnType = GetDelphiJWTReturnType.keys
    
    model.listPluralName = "GetDelphiJWTReturnTypes"
    model.syncPluralName = "GetDelphiJWTReturnTypes"
    
    model.fields(
      .field(getDelphiJWTReturnType.token, is: .optional, ofType: .string)
    )
    }
}