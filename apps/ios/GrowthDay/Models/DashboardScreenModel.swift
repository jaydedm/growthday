import Foundation
import Amplify

@Observable class DashboardScreenModel {
    var dailyFire: DailyFire?
    
    init() {
        Task {
            let response = await GrowthDayAPI.query(request: .getDailyFire())
            
            if let dailyFireResponse = response?.items.first {
                dailyFire = dailyFireResponse
            }
        }
    }
}
