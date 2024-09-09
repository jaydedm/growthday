import SwiftUI
import Amplify

@Observable
class ChallengeListViewModel {
    var challengeItems: [(id: String,challenge: Challenge, progress: ChallengeProgress?)] = []
    var nextChallengeToken: String? = nil
    var nextProgressToken: String? = nil
    var hasFetchedAllChallenges = false
    var isLoading = false
    
    var selectedTab: Filterable = ChallengeListTabs.all {
        didSet {
            Task {
                await reloadChallenges()
            }
        }
    }

    var hasNextPage: Bool {
        return nextChallengeToken != nil || nextProgressToken != nil
    }
    
    // Load challenges based on the selected tab
    private func reloadChallenges() async {
        // Reset state when tab changes
        challengeItems = []
        nextChallengeToken = nil
        nextProgressToken = nil
        hasFetchedAllChallenges = false
        
        await loadChallenges()
    }
    
    func loadChallenges() async {
        guard !isLoading else { return }
        isLoading = true

        let challengeResponse = await GrowthDayAPI.query(request: .listChallenges(nextToken: nextChallengeToken))
        let progressResponse = await GrowthDayAPI.query(request: .listChallengeProgressByOwnerAndEndTime(nextToken: nextProgressToken))

        guard let challenges = challengeResponse?.items else {
            isLoading = false
            return
        }

        // Separate completed and active progress
        let completedProgress = progressResponse?.items.filter { $0.isComplete } ?? []
        let activeProgress = progressResponse?.items.filter { !$0.isComplete } ?? []

        if selectedTab as! ChallengeListTabs == .completed {
            // Handle the "completed" tab where multiple progresses per challenge are allowed
            let orderedChallenges = orderByCompletion(completedProgress: completedProgress, challenges: challenges)
            challengeItems.append(contentsOf: orderedChallenges)
        } else {
            // Handle the "active" tab where only one active progress per challenge is allowed
            let orderedChallenges = orderByActivity(challenges: challenges, activeProgress: activeProgress)
            challengeItems.append(contentsOf: orderedChallenges)
        }

        nextChallengeToken = challengeResponse?.nextToken
        nextProgressToken = progressResponse?.nextToken

        if nextChallengeToken == nil && nextProgressToken == nil {
            hasFetchedAllChallenges = true
        }

        isLoading = false
    }

    // Order challenges by completion time or end time for completed challenges
    private func orderByCompletion(completedProgress: [ChallengeProgress], challenges: [Challenge]) -> [(id: String, challenge: Challenge, progress: ChallengeProgress?)] {
        let challengeMap = Dictionary(grouping: challenges, by: { $0.slugId })

        var orderedChallenges: [(id: String, challenge: Challenge, progress: ChallengeProgress?)] = []

        for progress in completedProgress {
            if let matchingChallenges = challengeMap[progress.entityId] {
                for challenge in matchingChallenges {
                    orderedChallenges.append(("\(challenge.slugId)-\(progress.id)" ,challenge, progress))
                }
            }
        }
        
        orderedChallenges.sort { lhs, rhs in
            let lhsDate = lhs.progress?.completionTime?.foundationDate ?? lhs.progress?.endTime.foundationDate ?? .distantPast
            let rhsDate = rhs.progress?.completionTime?.foundationDate ?? rhs.progress?.endTime.foundationDate ?? .distantPast
            return lhsDate > rhsDate
        }
        
        return orderedChallenges
    }

    // Order challenges by end time for active challenges
    private func orderByActivity(challenges: [Challenge], activeProgress: [ChallengeProgress]) -> [(id: String, challenge: Challenge, progress: ChallengeProgress?)] {
        var progressMap: [String: ChallengeProgress] = [:]

        // Ensure that only one progress per entity is mapped
        for progress in activeProgress {
            progressMap[progress.entityId] = progress
        }

        var orderedChallenges: [(id: String, challenge: Challenge, progress: ChallengeProgress?)] = []

        for challenge in challenges {
            let progress = progressMap[challenge.slugId]
            orderedChallenges.append(("\(challenge.slugId)-\(progress?.id ?? "")" ,challenge, progress))
        }

        orderedChallenges.sort { lhs, rhs in
            let lhsDate = lhs.progress?.endTime.foundationDate ?? .distantFuture
            let rhsDate = rhs.progress?.endTime.foundationDate ?? .distantFuture
            return lhsDate < rhsDate
        }

        return orderedChallenges
    }

    func fetchNextPage() async {
        await loadChallenges()
    }
}
