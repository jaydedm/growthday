import Foundation
import SwiftData
import Amplify

@Model
class DashboardProgressItemModel {
    var completeTime: Date?
    var parentId: String
    
    init(completeTime: Date? = nil, parentId: String) {
        self.completeTime = completeTime
        self.parentId = parentId
    }
    
    init(from dashboardProgressItem: DashboardProgressItem) {
        self.completeTime = dashboardProgressItem.completeTime?.foundationDate ?? nil
        self.parentId = dashboardProgressItem.parentId
    }
}
