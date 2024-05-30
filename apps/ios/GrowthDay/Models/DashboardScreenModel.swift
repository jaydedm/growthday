import Foundation
import Amplify

@Observable class DashboardScreenModel {
    var dailyFire: DailyFire?
    
    init() {
        Task {
//            let response = await GrowthDayAPI.query(request: .getDailyFire())
            
//            if let dailyFireEntity = response?.searchEntities.items.first {
//                dailyFire = await DailyFire(dailyFireEntity)
//            }
        }
    }
}
