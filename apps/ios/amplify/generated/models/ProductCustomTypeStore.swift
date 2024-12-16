// swiftlint:disable all
import Amplify
import Foundation

public enum ProductCustomTypeStore: String, EnumPersistable {
  case stripeGrowthdayinc = "STRIPE_GROWTHDAYINC"
  case stripeGrowthday = "STRIPE_GROWTHDAY"
  case stripeInfluencerpro = "STRIPE_INFLUENCERPRO"
  case stripeInfluencerprocircle = "STRIPE_INFLUENCERPROCIRCLE"
  case appStore = "APP_STORE"
  case playStore = "PLAY_STORE"
  case bodi = "BODI"
  case kajabi = "KAJABI"
}