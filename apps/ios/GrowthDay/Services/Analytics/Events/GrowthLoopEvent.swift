import SwiftUI

struct GrowthLoopEvent: Trackable {
    let eventName: String
    var taskId: String?
    var tasksCompleted: Int?
    var streakCount: Int?
    var properties: [String: Any] {
        return buildRudderProperties()
    }
    
    func buildRudderProperties() -> [String: Any] {
        var eventProperties = [String: Any]()
        taskId.map { eventProperties["task_id"] = $0 }
        eventProperties["tasks_completed"] = tasksCompleted
        eventProperties["streak_count"] = streakCount
        
        return eventProperties
    }
}
