// swiftlint:disable all
import Amplify
import Foundation

extension OfferingOverrides {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case skipCreditCard
    case trialDuration
    case trialFrequency
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let offeringOverrides = OfferingOverrides.keys
    
    model.listPluralName = "OfferingOverrides"
    model.syncPluralName = "OfferingOverrides"
    
    model.fields(
      .field(offeringOverrides.skipCreditCard, is: .optional, ofType: .bool),
      .field(offeringOverrides.trialDuration, is: .optional, ofType: .int),
      .field(offeringOverrides.trialFrequency, is: .optional, ofType: .enum(type: OfferingOverridesTrialFrequency.self))
    )
    }
}