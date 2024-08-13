// swiftlint:disable all
import Amplify
import Foundation

extension PaymentMethod {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case brand
    case last4
    case expMonth
    case expYear
    case name
    case address
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let paymentMethod = PaymentMethod.keys
    
    model.listPluralName = "PaymentMethods"
    model.syncPluralName = "PaymentMethods"
    
    model.fields(
      .field(paymentMethod.id, is: .required, ofType: .string),
      .field(paymentMethod.brand, is: .required, ofType: .string),
      .field(paymentMethod.last4, is: .required, ofType: .string),
      .field(paymentMethod.expMonth, is: .required, ofType: .int),
      .field(paymentMethod.expYear, is: .required, ofType: .int),
      .field(paymentMethod.name, is: .optional, ofType: .string),
      .field(paymentMethod.address, is: .optional, ofType: .embedded(type: Address.self))
    )
    }
}