// swiftlint:disable all
import Amplify
import Foundation

extension ReferralProfile {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case referralCode
    case paypalEmail
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let referralProfile = ReferralProfile.keys
    
    model.listPluralName = "ReferralProfiles"
    model.syncPluralName = "ReferralProfiles"
    
    model.fields(
      .field(referralProfile.referralCode, is: .required, ofType: .string),
      .field(referralProfile.paypalEmail, is: .required, ofType: .string)
    )
    }
}