// swiftlint:disable all
import Amplify
import Foundation

extension DashboardProgressItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case completeTime
    case parentId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let dashboardProgressItem = DashboardProgressItem.keys
    
    model.listPluralName = "DashboardProgressItems"
    model.syncPluralName = "DashboardProgressItems"
    
    model.fields(
      .field(dashboardProgressItem.completeTime, is: .optional, ofType: .dateTime),
      .field(dashboardProgressItem.parentId, is: .required, ofType: .string)
    )
    }
}