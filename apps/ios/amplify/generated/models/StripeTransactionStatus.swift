// swiftlint:disable all
import Amplify
import Foundation

public enum StripeTransactionStatus: String, EnumPersistable {
  case txDraft = "TxDraft"
  case txOpen = "TxOpen"
  case txPaid = "TxPaid"
  case txUncollectible = "TxUncollectible"
  case txVoid = "TxVoid"
}