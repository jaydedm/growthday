import SwiftUI
import SwiftData
import Amplify
import AVFoundation
import OSLog

@Observable
class Leaderboards {
    let logger = Logger(subsystem: "App Code", category: "Growth Loop")
    var streaksLeaderboard: [SyncLeaderboard] = []
    var ownerLeaderboard: SyncLeaderboard?
    var streaksNextToken: String?
    var coinsLeaderboard: [SyncLeaderboard] = []
    var coinsNextToken: String?
    var referralsLeaderboard: [SyncLeaderboard] = []
    var referralsNextToken: String?
    var selectedMonth: Date = Date()
    let leaderboardLimit = 100
    let currentMonth: String = Date().formatted(as: "yyyy-MM")

    @MainActor
    func onAppear() async {
        await getStreaksLeaderboard()
        await getCoinsLeaderboard()
        await getReferralLeaderboard()
    }

    @MainActor
    func getOwnerLeaderboard() async {
        if let response = await GrowthDayAPI.query(request: .getOwnerLeaderboard(for: selectedMonth.formatted(as: "yyyy-MM"))) {
            withAnimation {
                ownerLeaderboard = response
            }
        }
    }

    @MainActor
    func getStreaksLeaderboard() async {
        if let response = await GrowthDayAPI.query(request: .listLeaderboardStreaks(for: selectedMonth.formatted(as: "yyyy-MM"))) {
            withAnimation {
                streaksLeaderboard = response.items
                streaksNextToken = response.nextToken
            }
        }
    }

    @MainActor
    func getCoinsLeaderboard() async {
        if let response = await GrowthDayAPI.query(request: .listLeaderboardCoins(for: currentMonth)) {
            withAnimation {
                coinsLeaderboard = response.items
                coinsNextToken = response.nextToken
            }
        }
    }

    @MainActor
    func getReferralLeaderboard() async {
        if let response = await GrowthDayAPI.query(request: .listLeaderboardReferrals(for: currentMonth)) {
            withAnimation {
                referralsLeaderboard = response.items
                referralsNextToken = response.nextToken
            }
        }
    }

    @MainActor
    func loadMoreStreaksLeaderboards() async {
        if let response = await GrowthDayAPI.query(request: .listLeaderboardStreaks(for: currentMonth, nextToken: streaksNextToken)) {
            withAnimation {
                streaksLeaderboard.append(contentsOf: response.items)
                if streaksLeaderboard.count > leaderboardLimit {
                    streaksLeaderboard = Array(streaksLeaderboard.prefix(100))
                }
            }
        }
    }

    @MainActor
    func loadMoreCoinsLeaderboards() async {
        if let response = await GrowthDayAPI.query(request: .listLeaderboardCoins(for: currentMonth, nextToken: coinsNextToken)) {
            withAnimation {
                coinsLeaderboard.append(contentsOf: response.items)
                if coinsLeaderboard.count > leaderboardLimit {
                    coinsLeaderboard = Array(coinsLeaderboard.prefix(100))
                }
            }
        }
    }

    @MainActor
    func loadMoreReferralsLeaderboards() async {
        if let response = await GrowthDayAPI.query(request: .listLeaderboardReferrals(for: currentMonth, nextToken: referralsNextToken)) {
            withAnimation {
                referralsLeaderboard.append(contentsOf: response.items)
            }
        }
    }
}
