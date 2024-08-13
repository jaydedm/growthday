// swiftlint:disable all
import Amplify
import Foundation

extension RevenueCatSubscriber {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case entitlements
    case firstSeen
    case managementUrl
    case nonSubscriptions
    case originalAppUserId
    case originalApplicationVersion
    case originalPurchaseDate
    case otherPurchases
    case subscriptions
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let revenueCatSubscriber = RevenueCatSubscriber.keys
    
    model.listPluralName = "RevenueCatSubscribers"
    model.syncPluralName = "RevenueCatSubscribers"
    
    model.fields(
      .field(revenueCatSubscriber.entitlements, is: .optional, ofType: .string),
      .field(revenueCatSubscriber.firstSeen, is: .optional, ofType: .string),
      .field(revenueCatSubscriber.managementUrl, is: .optional, ofType: .string),
      .field(revenueCatSubscriber.nonSubscriptions, is: .optional, ofType: .string),
      .field(revenueCatSubscriber.originalAppUserId, is: .optional, ofType: .string),
      .field(revenueCatSubscriber.originalApplicationVersion, is: .optional, ofType: .string),
      .field(revenueCatSubscriber.originalPurchaseDate, is: .optional, ofType: .string),
      .field(revenueCatSubscriber.otherPurchases, is: .optional, ofType: .string),
      .field(revenueCatSubscriber.subscriptions, is: .optional, ofType: .string)
    )
    }
}