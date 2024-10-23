import Foundation
import SwiftData
import Amplify

/// This model is created to support caching of DashboardCardItem with SwiftData.
/// Since Amplify generates DashboardCardItem as a struct, we basically have to duplicate it as a class to work with SwiftData.

@Model
class DashboardCardItemModel {
    var id: String
    var order: Int
    var type: DashboardCardItemType?
    var image: DashboardCardImage?
    var entityId: String?
    var customPrompt: String?
    var assessmentType: DashboardCardItemAssessmentType?
    var createdAt: Date?
    var updatedAt: Date?
    
    init(id: String, order: Int, type: DashboardCardItemType? = nil, image: DashboardCardImage? = nil, entityId: String? = nil, customPrompt: String? = nil, assessmentType: DashboardCardItemAssessmentType? = nil, createdAt: Temporal.DateTime? = nil, updatedAt: Temporal.DateTime? = nil) {
        self.id = id
        self.order = order
        self.type = type
        self.image = image
        self.entityId = entityId
        self.customPrompt = customPrompt
        self.assessmentType = assessmentType
        self.createdAt = createdAt?.foundationDate ?? .now
        self.updatedAt = updatedAt?.foundationDate ?? .now
    }
    
    init(from dashboardCardItem: DashboardCardItem) {
        self.id = dashboardCardItem.id
        self.order = dashboardCardItem.order
        self.type = dashboardCardItem.type
        self.image = dashboardCardItem.image
        self.entityId = dashboardCardItem.entityId
        self.customPrompt = dashboardCardItem.customPrompt
        self.assessmentType = dashboardCardItem.assessmentType
        self.createdAt = dashboardCardItem.createdAt?.foundationDate ?? .now
        self.updatedAt = dashboardCardItem.updatedAt?.foundationDate ?? .now
    }
}
