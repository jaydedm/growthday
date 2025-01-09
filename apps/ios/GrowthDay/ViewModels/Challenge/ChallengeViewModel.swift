import Foundation
import SwiftUI
import Amplify

@Observable
class ChallengeViewModel {
    var challenge: Challenge?
    var challengeProgress: ChallengeProgress?
    var isLoading = false
    var growthCoin: GrowthCoinTransaction?

    var activeDayIndex: Int? = nil

    var selectedDayIndex: Int = 0
    var activeDay: ChallengeDay?
    var activeDayProgress: ChallengeDayProgress?

    var selectedTab: TabBarItem = TabBarItem(text: "Introduction")

    @MainActor
    func loadChallenge(challengeId: String, initialProgress: ChallengeProgress?) async {
        guard challengeId != challenge?.id else { return }

        isLoading = true

        self.challenge = await GrowthDayAPI.query(request: .getChallenge(id: challengeId))

        if let initialProgress {
            self.challengeProgress = initialProgress
        } else {
            await loadChallengeProgress(challengeId: challengeId)
        }

        guard let challenge else {
            return
        }

        // Determine the active day
        if challengeProgress?.isComplete != false {
            selectedDayIndex = 0
        } else {
            selectedDayIndex = challenge.days.lastIndex { day in
                (challengeProgressMap[day.id!]?.startTime.foundationDate ?? .distantFuture) <= Date()
            } ?? 0
        }

        activeDay = challenge.days[safe: selectedDayIndex]
        activeDayProgress = activeDay.flatMap { challengeProgressMap[$0.id!] }
        if activeDayIndex == nil {
            activeDayIndex = selectedDayIndex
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

    @MainActor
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
                    entityId: task.id ?? ""
                )
            } ?? []

            return ChallengeDayProgress(
                id: UUID().uuidString,
                startTime: Temporal.DateTime(dayStartTime),
                completeTime: nil,
                entityId: day.id ?? "",
                coinsEarned: 0,
                children: tasks
            )
        }

        let user = await AuthSessionModel.getCurrentUser()
        let owner = "\(user?.userId ?? "")"

        // Join the challenge by creating a new ChallengeProgress
        let newProgress = ChallengeProgress(
            id: UUID().uuidString,
            entityId: challenge.id,
            startTime: Temporal.DateTime(startTime),
            endTime: Temporal.DateTime(endTime),
            coinsEarned: 0,
            children: children,
            owner: owner
        )

        let response = await GrowthDayAPI.mutate(request: .create(newProgress, authMode: .amazonCognitoUserPools))
        
        Analytics.track(
            event: ChallengeEvent(
                eventName: "challenge_joined",
                challengeId: challenge.id
            )
        )
        
        if let response{
            self.challengeProgress = response
        }
    }
    func calculateRestrictionState(dayIndex: Int, taskIndex: Int, dayProgress: ChallengeDayProgress?) -> RestrictionState {
        guard let challenge else {
            return RestrictionState(type: .none, timeToUnlock: nil)
        }

        let currentTime = Date()

        // Challenge premier
        if challenge.isInFuture {
            let timeToUnlock = challenge.startTime?.foundationDate.addingTimeInterval(Double(dayIndex) * 86400).timeIntervalSince(currentTime)
            return RestrictionState(type: .notStarted, timeToUnlock: timeToUnlock)
        }

        guard let dayProgress else {
            return RestrictionState(type: .notJoined, timeToUnlock: nil)
        }

        let dayStartTime = dayProgress.startTime.foundationDate
        if dayStartTime > currentTime {
            let timeToUnlock = dayStartTime.timeIntervalSince(currentTime)
            return RestrictionState(type: .lockedDay, timeToUnlock: timeToUnlock)
        }

        return RestrictionState(type: .none, timeToUnlock: nil)
    }


    @MainActor
    func updateActiveDay() {
        guard let challenge else {
            return
        }
        activeDay = challenge.days[safe: selectedDayIndex]
        activeDayProgress = activeDay.flatMap { challengeProgressMap[$0.id!] }
    }

    @MainActor
    func completeChallengeTask(dayId: String, taskId: String) async {
        guard var progress = challengeProgress else { return }
        guard var challengeId = challenge?.id else { return }
        let originalCoins = progress.coinsEarned ?? 0
        let now = Temporal.DateTime(Date())

        // Find the day and task indices within the progress object
        guard let dayIndex = progress.children?.firstIndex(where: { $0?.entityId == dayId }),
              var day = progress.children?[dayIndex],
              let taskIndex = day.children?.firstIndex(where: { $0?.entityId == taskId }) else { return }

        // Update the task's completeTime
        day.children?[taskIndex]?.completeTime = now
        
        Analytics.track(
            event: ChallengeEvent(
                eventName: "challenge_task_completed",
                challengeId: challengeId,
                challengeTaskId: taskIndex,
                challengeDayId: dayIndex
            )
        )
        
        // Check if all tasks are completed
        let allTasksCompleted = day.children?.allSatisfy { $0?.completeTime != nil } ?? false
        if allTasksCompleted {
            day.completeTime = now
            if (day.coinsEarned ?? 0) == 0 {
                day.coinsEarned = 1
                progress.coinsEarned = (progress.coinsEarned ?? 0) + 1
            }
            Analytics.track(
                event: ChallengeEvent(
                    eventName: "challenge_day_completed",
                    challengeId: challengeId,
                    challengeDayId: dayIndex,
                    coinsEarned: day.coinsEarned ?? 0
                )
            )
        }

        // Reassign the updated day back to the progress object
        progress.children?[dayIndex] = day

        // Check if all days are completed
        let allDaysCompleted = progress.children?.allSatisfy { $0?.completeTime != nil } ?? false
        if allDaysCompleted {
            progress.completeTime = now
            Analytics.track(
                event: ChallengeEvent(
                    eventName: "challenge_completed",
                    challengeId: challengeId,
                    coinsEarned: progress.coinsEarned
                )
            )
        }

        progress.owner = nil
        if let response = await GrowthDayAPI.mutate(request: .update(progress, authMode: .amazonCognitoUserPools)) {
            self.challengeProgress = response

            let coinsDelta = (response.coinsEarned ?? 0) - originalCoins
            if coinsDelta > 0 {
                if let coinTransaction = await GrowthCoinModel.createTransaction(
                    coinsAdded: coinsDelta,
                    source: .challenge,
                    sourceEvent: .challengeTaskCompleted,
                    validator: .noValidation
                ) {
                    self.growthCoin = coinTransaction
                }
            } else {
                self.growthCoin?.coinsAdded = 0
            }
        }
    }

    @MainActor
    func uncompleteChallengeTask(dayId: String, taskId: String) async {
        guard var progress = challengeProgress else { return }

        // Find the day and task indices within the progress object
        guard let dayIndex = progress.children?.firstIndex(where: { $0?.entityId == dayId }),
              var day = progress.children?[dayIndex],
              let taskIndex = day.children?.firstIndex(where: { $0?.entityId == taskId }) else { return }

        // Update the task's completeTime to nil
        day.children?[taskIndex]?.completeTime = nil

        // If the day was marked complete, unmark it and revert the coin count
        if day.completeTime != nil {
            day.completeTime = nil
            if (day.coinsEarned ?? 0) > 0 {
                day.coinsEarned = 0
                progress.coinsEarned = max((progress.coinsEarned ?? 0) - 1, 0)
            }
        }

        // Reassign the updated day back to the progress object
        progress.children?[dayIndex] = day

        progress.owner = nil
        let response = await GrowthDayAPI.mutate(request: .update(progress, authMode: .amazonCognitoUserPools))
        self.challengeProgress = response
    }

}



enum ChallengeRestrictionType {
    case notStarted
    case notJoined
    case lockedDay
    case none
}

struct RestrictionState {
    var type: ChallengeRestrictionType
    var timeToUnlock: TimeInterval?
}
