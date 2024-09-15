// swiftlint:disable all
import Amplify
import Foundation

extension DashboardCardImage {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case width
    case height
    case s3Key
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let dashboardCardImage = DashboardCardImage.keys
    
    model.listPluralName = "DashboardCardImages"
    model.syncPluralName = "DashboardCardImages"
    
    model.fields(
      .field(dashboardCardImage.width, is: .optional, ofType: .int),
      .field(dashboardCardImage.height, is: .optional, ofType: .int),
      .field(dashboardCardImage.s3Key, is: .required, ofType: .string)
    )
    }
}