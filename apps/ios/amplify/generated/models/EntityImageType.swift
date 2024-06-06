// swiftlint:disable all
import Amplify
import Foundation

public enum EntityImageType: String, EnumPersistable {
  case background = "BACKGROUND"
  case banner = "BANNER"
  case landscape = "LANDSCAPE"
  case portrait = "PORTRAIT"
  case thumbnail = "THUMBNAIL"
  case title = "TITLE"
}