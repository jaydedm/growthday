// swiftlint:disable all
import Amplify
import Foundation

public enum StripeTransactionStatus: String, EnumPersistable {
  case draft
  case open
  case paid
  case uncollectible
  case void
}