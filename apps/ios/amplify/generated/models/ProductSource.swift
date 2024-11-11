// swiftlint:disable all
import Amplify
import Foundation

public enum ProductSource: String, EnumPersistable {
  case stripeMain = "STRIPE_MAIN"
  case stripeOld = "STRIPE_OLD"
  case bodi = "BODI"
  case kajabi = "KAJABI"
}