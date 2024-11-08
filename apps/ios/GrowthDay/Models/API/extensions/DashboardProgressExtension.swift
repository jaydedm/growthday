import AWSPluginsCore
import Amplify

extension DashboardProgress {
    static func get() async -> DashboardProgress? {
        return await GrowthDayAPI.query(request: .getDashboardProgress())
    }
    
    static func create(_ dashboardProgress: DashboardProgress) async -> DashboardProgress? {
        if let request = await GraphQLRequest<DashboardProgress>.createDashboardProgress(dashboardProgress) {
            return await GrowthDayAPI.query(request: request)
        }
        
        return nil
    }
    
    static func update(_ dashboardProgress: DashboardProgress) async -> DashboardProgress? {
        if let request = await GraphQLRequest<DashboardProgress>.updateDashboardProgress(dashboardProgress) {
            return await GrowthDayAPI.mutate(request: request)
        }
        
        return nil
    }
}
