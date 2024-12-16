// swiftlint:disable all
import Amplify
import Foundation

extension CreateGiftSubscriptionsReturnType {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case executionArn
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let createGiftSubscriptionsReturnType = CreateGiftSubscriptionsReturnType.keys
    
    model.listPluralName = "CreateGiftSubscriptionsReturnTypes"
    model.syncPluralName = "CreateGiftSubscriptionsReturnTypes"
    
    model.fields(
      .field(createGiftSubscriptionsReturnType.executionArn, is: .optional, ofType: .string)
    )
    }
}