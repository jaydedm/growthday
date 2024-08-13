// swiftlint:disable all
import Amplify
import Foundation

extension RevenueCatEntitlementResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case requestDate
    case subscriber
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let revenueCatEntitlementResponse = RevenueCatEntitlementResponse.keys
    
    model.listPluralName = "RevenueCatEntitlementResponses"
    model.syncPluralName = "RevenueCatEntitlementResponses"
    
    model.fields(
      .field(revenueCatEntitlementResponse.requestDate, is: .required, ofType: .string),
      .field(revenueCatEntitlementResponse.subscriber, is: .required, ofType: .embedded(type: RevenueCatSubscriber.self))
    )
    }
}