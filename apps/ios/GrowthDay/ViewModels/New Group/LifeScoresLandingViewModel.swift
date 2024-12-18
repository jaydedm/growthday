import Foundation
import SwiftUI
import Amplify

@Observable
class LifeScoresLandingViewModel {
    var dailyScores: [DailyLifescore] = []
    var monthlyScores: [MonthlyLifescore] = []
    
    func onAppear() {
        if dailyScores.isEmpty || monthlyScores.isEmpty {
            Task {
                await getLifeScores()
            }
        }
    }
    
    func getLifeScores() async {
        let response = await GrowthDayAPI.query(request: .listDailyAndMonthlyLifeScores())
    
        /// Parse Daily LifeScores
        if let dailyJSON = response?.value(at: "daily"),
           let dailyData = try? JSONEncoder().encode(dailyJSON),
           let _dailyScores = try? JSONDecoder().decode(Items<DailyLifescore>.self, from: dailyData) {
            await MainActor.run {
                dailyScores = _dailyScores.items
            }
        }
        
        /// Parse Monthly LifeScores
        if let monthlyJSON = response?.value(at: "monthly"),
           let monthlyData = try? JSONEncoder().encode(monthlyJSON),
           let _monthlyScores = try? JSONDecoder().decode(Items<MonthlyLifescore>.self, from: monthlyData) {
            await MainActor.run {
                monthlyScores = _monthlyScores.items
            }
        }
    }
    
    @MainActor
    func getAverage(scores: [Int], maxScore: Int) -> Int {
        guard !scores.isEmpty else { return 0 }
        
        let sum = scores.reduce(0) { $0 + $1 }
        let average = Double(sum) / Double(maxScore) * 100
        return Int(average)
    }
}
