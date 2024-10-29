import Foundation
import SwiftUI
import Amplify

extension LifeScoresHistoryScreen {
    @Observable
    class ViewModel {
        /// All LifeScores in the past 365 days
        var dailyScores: [DailyLifescore] = []
        var monthlyScores: [MonthlyLifescore] = []
        
        /// LifeScores filtered by date and/or specific field
        var filteredDailyLifeScoresData: [ChartData] = []
        var filteredMonthlyLifeScoresData: [ChartData] = []
        
        var selectedTab: TabBarItem = TabBarItem(text: "Daily Habits")
        var selectedFilterItem: Filterable = AssessmentPrompt.all
        var lifeScoresPeriod: LifeScoresPeriods = .week
        var filterItems: [any Filterable] = []
        
        func onAppear() {
            if dailyScores.isEmpty || monthlyScores.isEmpty {
                Task {
                    await getLifeScores()
                }
            }
        }
        
        func getLifeScores() async {
            let dailyResponse = await GrowthDayAPI.query(request: .listDailyLifeScoresByOwnerAndCreatedAt(365, nextToken: nil))
            let monthlyResponse = await GrowthDayAPI.query(request: .listMonthlyLifeScoresByOwnerAndCreatedAt(365, nextToken: nil))
            
            if let newScores = dailyResponse {
                withAnimation {
                    dailyScores.append(contentsOf: newScores)                    
                }
            }
            
            if let newMonthlyScores = monthlyResponse {
                withAnimation {
                    monthlyScores.append(contentsOf: newMonthlyScores)                    
                }
            }
        }
        
        func getAverage(scores: [Int], maxScore: Int) -> Int {
            guard !scores.isEmpty else { return 0 }
            
            let sum = scores.reduce(0) { $0 + $1 }
            let average = Double(sum) / Double(maxScore) * 100
            return Int(average)
        }
        
        func filterDailyLifeScoresData() {
            let filter = selectedFilterItem as! AssessmentPrompt
            let dataWithinSelectedTimePeriod = filterDailyLifescores(withinLastDays: lifeScoresPeriod.rawValue, from: dailyScores)
            
            let _filteredDailyLifeScoresData = dataWithinSelectedTimePeriod.map {
                switch filter {
                case .clarity:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.clarityScore
                    )
                case .energy:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.energyScore
                    )
                case .necessity:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.necessityScore
                    )
                case .productivity:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.productivityScore
                    )
                case .influence:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.influenceScore
                    )
                case .courage:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.courageScore
                    )
                case .movement:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.movementScore
                    )
                case .mood:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.moodScore
                    )
                case .sleep:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.sleepScore
                    )
                case .nutrition:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.nutritionScore
                    )
                default:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.averageScorePercentage
                    )
                    
                }
            }
            
            withAnimation(.snappy) {
                filteredDailyLifeScoresData = _filteredDailyLifeScoresData
            }
        }
        
        private func filterDailyLifescores(withinLastDays days: Int, from list: [DailyLifescore]) -> [DailyLifescore] {
            let calendar = Calendar.current
            let currentDate = Date()
            let startDate = calendar.date(byAdding: .day, value: -days, to: currentDate)!

            return list.filter { dailyLifescore in
                return dailyLifescore.createdAt.foundationDate >= startDate
            }
        }
        
        private func filterMonthlyLifescores(withinLastDays days: Int, from list: [MonthlyLifescore]) -> [MonthlyLifescore] {
            let calendar = Calendar.current
            let currentDate = Date()
            let startDate = calendar.date(byAdding: .day, value: -days, to: currentDate)!

            return list.filter { dailyLifescore in
                return dailyLifescore.createdAt.foundationDate >= startDate
            }
        }
        
        func filterMonthlyLifeScoresData() {
            let filter = selectedFilterItem as! AssessmentPrompt
            let dataWithinSelectedTimePeriod = filterMonthlyLifescores(withinLastDays: lifeScoresPeriod.rawValue, from: monthlyScores)
            
            let _filteredMonthlyLifeScoresData = dataWithinSelectedTimePeriod.map {
                switch filter {
                case .health:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.healthScore
                    )
                case .mentalAndEmotional:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.mentalAndEmotionalScore
                    )
                case .partnerAndLove:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.partnerAndLoveScore
                    )
                case .family:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.familyScore
                    )
                case .friends:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.friendScore
                    )
                case .mission:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.missionScore
                    )
                case .experience:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.experienceScore
                    )
                case .spirit:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.spiritScore
                    )
                case .finance:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.financeScore
                    )
                case .learning:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.learningScore
                    )
                default:
                    ChartData(
                        date: $0.createdAt.foundationDate,
                        score: $0.averageScorePercentage
                    )
                }
            }
            
            withAnimation(.snappy) {
                filteredMonthlyLifeScoresData = _filteredMonthlyLifeScoresData
            }
        }
        
        func updateFilters() {
            selectedFilterItem = AssessmentPrompt.all
            
            withAnimation(.snappy) {
                if selectedTab.text == "Daily Habits" {
                    filterItems = AssessmentPrompt.dailyFilters
                } else {
                    filterItems = AssessmentPrompt.wholeLifeFilters
                }                
            }
        }
    }
}

enum LifeScoreType {
    case daily
    case monthly
}

enum LifeScoresPeriods: Int, CaseIterable {
    case week = 7
    case month = 30
    case quarter = 90
    case semiAnnual = 180
    case annual = 365
    
    var text: String {
        switch self {
        case .week:
            return "7 Days"
        case .month:
            return "30 Days"
        case .quarter:
            return "3 Months"
        case .semiAnnual:
            return "6 Months"
        case .annual:
            return "12 Months"
        }
    }
}

