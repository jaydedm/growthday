import SwiftUI
import SwiftData
import Amplify
import AVFoundation
import OSLog


@Observable
class GrowthLoop {
    var completionStatus: [GrowthLoopStep: StreakIndicatorStatus] = [:]
    var dashboardCards: [DashboardCardItemModel] = []
    var dashboardProgressItems: [DashboardProgressItemModel] = []
    var mediaObserver: Any?
    var modelContext: ModelContext?
    var player: MediaPlayerModel?
    var isShowingCompletionAlert: Bool = false
    let logger = Logger(subsystem: "App Code", category: "Growth Loop")
    
    @MainActor
    func complete(_ step: GrowthLoopStep) {
        // Stop if the step is already complete
        guard completionStatus[step] != .complete else { return }
        trackTaskProgress(step, status: .taskCompleted)
        completionStatus[step] = .complete
        
        // Ensure we have the matching dashboard card
        guard let stepItem = dashboardCards.first(where: { $0.order == step.order }) else {
            return
        }
        
        Task {
            // Try to load existing progress; if none, create it
            var dashboardProgress = await DashboardProgress.get()
            if dashboardProgress == nil {
                dashboardProgress = await newDashboardProgress()
            }
            
            guard var dashboardProgress = dashboardProgress else { return }
            
            
            // If there are no children, create a new dashboard progress
            if (dashboardProgress.children?.isEmpty ?? true) {
                let newDashboardProgress = await newDashboardProgress()
                dashboardProgress.children = newDashboardProgress.children
            }
            
            var childIndex = dashboardProgress.children?.firstIndex {
                $0.parentId == stepItem.id
            }
            
            // If not found, try creating a new dashboard progress and re-check
            if childIndex == nil {
                let newDashboardProgress = await newDashboardProgress()
                dashboardProgress.children = newDashboardProgress.children  // Reassign children
                childIndex = dashboardProgress.children?.firstIndex {
                    $0.parentId == stepItem.id
                }
            }
            
            guard let index = childIndex else { return }
            
            // Mark child's step as complete
            dashboardProgress.children?[index].completeTime = Temporal.DateTime.now()
            
            // Check if all child steps are complete
            let isGrowthLoopComplete = dashboardProgress.children?.allSatisfy {
                $0.completeTime != nil
            } ?? false
            
            if isGrowthLoopComplete {
                dashboardProgress.completeTime = Temporal.DateTime.now()
                isShowingCompletionAlert = true
            }
            
            // Update the dashboard progress remotely with retry logic
            await updateDashboardProgressWithRetry(dashboardProgress, maxRetries: 3, delay: 2)
        }
    }
    
    @MainActor
    private func updateDashboardProgressWithRetry(_ dashboardProgress: DashboardProgress, maxRetries: Int, delay: UInt64) async {
        var retries = 0
        while retries < maxRetries {
            if let response = await DashboardProgress.update(dashboardProgress) {
                updateProgressCache(response.children)
                return
            }
            retries += 1
            if retries < maxRetries {
                try? await Task.sleep(nanoseconds: delay * 1_000_000_000)
            }
        }
        print("Failed to update dashboard progress after \(maxRetries) retries.")
    }
    
    @MainActor
    func configure(_ modelContext: ModelContext, player: MediaPlayerModel) async {
        self.modelContext = modelContext
        self.player = player
        await syncDashboardCards()
        await syncDashboardProgress()
        addMediaListener()
    }
    
    @MainActor
    func syncDashboardCards() async {
        guard let modelContext else {
            return logger.error("Tried to update the progress cache without a model context. Call configure() first.")
        }
        
        let dashboardCard: DashboardCard? = await GrowthDayAPI.query(request: .getDashboardCard())
        let dashboardCards: [DashboardCardItemModel] = dashboardCard?.children?.elements.map {
            DashboardCardItemModel(from: $0)
        } ?? []
        
        if let date = dashboardCard?.date{
            UserDefaults.standard
                .set(date.formattedAsDDMMYYYY, forKey: "DashboardCardDate")
        }
        
        if !dashboardCards.isEmpty {
            try? modelContext.delete(model: DashboardCardItemModel.self)
            logger.info("deleted Dashboard Cards")
            
            dashboardCards.forEach {
                logger.info("inserted \($0.id) into DB")
                modelContext.insert($0)
            }
        }
    }
    
    @MainActor
    func syncDashboardProgress() async {
        let dashboardProgress = await DashboardProgress.get()
        
        if dashboardProgress != nil {
            updateProgressCache(dashboardProgress?.children)
        } else {
            let newDashboardProgress = await newDashboardProgress()
            _ = await DashboardProgress.create(newDashboardProgress)
        }
    }
    
    @MainActor
    func syncCompletionStatus() {
        let sortedStatus: [GrowthLoopStep: StreakIndicatorStatus] = Dictionary(uniqueKeysWithValues: dashboardCards.map { (card) in
            let key = GrowthLoopStep(from: card.order)
            let progress = dashboardProgressItems.first(where: { $0.parentId == card.id })?.completeTime ?? nil
            let value: StreakIndicatorStatus = progress == nil ? .inComplete : .complete
            
            return (key, value)
        })
        
        self.completionStatus = sortedStatus
    }
    
    @MainActor
    func setDashboardCards(_ newDashboardCards: [DashboardCardItemModel]) {
        newDashboardCards.forEach { new in
            if let existingIndex = dashboardCards.firstIndex(
                where: { $0.order == new.order
                }) {
                dashboardCards[existingIndex] = new
            } else {
                dashboardCards.append(new)
            }
        }
    }
    
    func trackTaskProgress(_ step: GrowthLoopStep, status: dashboardAnalyticsStatus) {
        let completedTasks = completionStatus.values.filter { $0 == .complete }
        let _tasksCompleted = status == .taskCompleted ? completedTasks.count + 1 : completedTasks.count
        
        if completionStatus[step] != .complete {
            Analytics.track(
                event: GrowthLoopEvent(
                    eventName: status.rawValue,
                    taskId: step.analyticsEventName,
                    tasksCompleted: _tasksCompleted
                )
            )
        }
    }
    
    func trackStreakProgress(streakCount: Int) {
        Analytics.track(
            event: GrowthLoopEvent(
                eventName: dashboardAnalyticsStatus.streakCompleted.rawValue,
                streakCount: streakCount
            )
        )
    }
    
    func addMediaListener() {
        guard let player else {
            return logger.error("Tried to add growth loop media listeners without a player instance. Call configure() first.")
        }
        
        let interval = CMTime(seconds: 30, preferredTimescale: CMTimeScale(NSEC_PER_SEC))
        self.mediaObserver = player.AVPlayerInstance.addPeriodicTimeObserver(forInterval: interval, queue: .main) { time in
            let entityType = player.currentItem?.entityType
            
            guard time.seconds > 120 else { return }
            
            DispatchQueue.main.async {
                switch entityType {
                case .dailyfire:
                    self.complete(.dailyFire)
                case .featuredVideo:
                    self.complete(.featuredVideo)
                default:
                    return
                }
            }
        }
    }
    
    private func newDashboardProgress() async -> DashboardProgress {
        let owner = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        var progress = DashboardProgress(date: .now(), owner: owner)
        var progressItems: [DashboardProgressItem] = []
        
        dashboardCards.forEach { card in
            let progressItem = dashboardProgressItems.first(where: { item in item.parentId == card.id })
            let completeTime = progressItem?.completeTime == nil ? nil : Temporal.DateTime((progressItem?.completeTime)!)
            return progressItems.append(DashboardProgressItem(completeTime: completeTime, parentId: card.id))
        }
        
        progress.children = progressItems
        return progress
    }
    
    private func updateProgressCache(_ progressItems: [DashboardProgressItem]?) {
        guard let modelContext else { return logger.error("Tried to update the progress cache without a model context. Call configure() first.") }
        
        let dashboardProgressItems = progressItems.map {
            return $0.map {
                DashboardProgressItemModel(from: $0)
            }
        } ?? []
        
        self.dashboardProgressItems = dashboardProgressItems
        if !dashboardProgressItems.isEmpty {
            try? modelContext.delete(model: DashboardProgressItemModel.self)
            dashboardProgressItems.forEach {
                modelContext.insert($0)
            }
        } else {
            try? modelContext.delete(model: DashboardProgressItemModel.self)
        }
    }
}

enum dashboardAnalyticsStatus: String {
    case taskStart = "dashboard_task_start"
    case taskCompleted = "dashboard_task_completed"
    case streakCompleted = "dashboard_streak_completed"
}
