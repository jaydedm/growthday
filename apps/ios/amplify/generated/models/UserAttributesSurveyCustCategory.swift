// swiftlint:disable all
import Amplify
import Foundation

public enum UserAttributesSurveyCustCategory: String, EnumPersistable {
  case entrepreneur = "ENTREPRENEUR"
  case employee = "EMPLOYEE"
  case student = "STUDENT"
  case executive = "EXECUTIVE"
  case other = "OTHER"
}