import Foundation
import SwiftUI
import Amplify

@Observable
class ChallengeViewModel {
    var challenge: Challenge?
    var challengeProgress: ChallengeProgress?
    var isLoading = false
    
    
    var selectedTab: TabBarItem = TabBarItem(text: "Introduction")
    
    func loadChallenge(challengeId: String, initialProgress: ChallengeProgress?) async {
        if challengeId == challenge?.id{
            return
        }
        isLoading = true
        let challenge = await GrowthDayAPI.query(request: .getChallenge(id: challengeId))
        
        self.challenge = challenge
        
        if let initialProgress {
            self.challengeProgress = initialProgress
        } else {
            await loadChallengeProgress(challengeId: challengeId)
        }
        
        isLoading = false
    }
    
    
    var challengeProgressMap: [String: ChallengeDayProgress]  {
        guard let children = self.challengeProgress?.children else { return [:] }
        return Dictionary(uniqueKeysWithValues: children.compactMap { ($0?.entityId ?? "", $0) as? (String, ChallengeDayProgress) })
    }
    
    private func loadChallengeProgress(challengeId: String) async {
        let progressList = await GrowthDayAPI.query(request: .listChallengeProgressByOwnerAndEndTime())
        self.challengeProgress = progressList?.items.first { !$0.isComplete && $0.entityId == challengeId }
    }
    
    func joinChallenge() async {
        guard let challenge else {
            return
        }
        
        
        let startTime = challenge.isChallengeEvergreen ?  Calendar.current.startOfDay(for: Date()): challenge.startTime?.foundationDate
        
        guard let startTime else {
            return
        }
        
        let endTime = Calendar.current.date(byAdding: .day, value: challenge.days.count, to: startTime)?.addingTimeInterval(-1) ?? startTime
        
        // Prepare children (progress days and tasks)
        let children = challenge.days.enumerated().map { index, day -> ChallengeDayProgress in
            let dayStartTime = Calendar.current.date(byAdding: .day, value: index, to: startTime) ?? startTime
            
            let tasks = day.children?.entities.items.map { task -> ChallengeTaskProgress in
                return ChallengeTaskProgress(
                    id: UUID().uuidString,
                    entityId: task.slugId ?? ""
                )
            } ?? []
            
            return ChallengeDayProgress(
                id: UUID().uuidString,
                startTime: Temporal.DateTime(dayStartTime),
                completeTime: nil,
                entityId: day.slugId ?? "",
                coinsEarned: 0,
                children: tasks
            )
        }
        
        let user = await AuthSessionModel.getCurrentUser()
        let owner = "\(user?.userId ?? "")"
        
        // Join the challenge by creating a new ChallengeProgress
        let newProgress = ChallengeProgress(
            id: UUID().uuidString,
            entityId: challenge.slugId,
            startTime: Temporal.DateTime(startTime),
            endTime: Temporal.DateTime(endTime),
            coinsEarned: 0,
            children: children,
            owner: owner
        )
        
        let response = await GrowthDayAPI.mutate(request: .create(newProgress, authMode: .amazonCognitoUserPools))
        
        if let response{
            self.challengeProgress = response
        }
    }
    
}


