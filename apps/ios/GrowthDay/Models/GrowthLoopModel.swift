import SwiftUI
import SwiftData
import Amplify

@Observable
class GrowthLoop {
    var dailyFireStatus: StreakIndicatorStatus = .onDeck
    var dashboardCards: [DashboardCardItemModel] = []
    var dashboardProgressItems: [DashboardProgressItemModel] = []
    
    func complete(_ step: GrowthLoopStep, context: ModelContext) {
        switch step {
        case .dailyFire:
            Task {
                await completeDailyFire(context)
            }
        default:
           return
        }
    }
    
    private func completeDailyFire(_ context: ModelContext) async {
        let dailyFireCard = dashboardCards.first(where: { $0.order == 1 })
        var dashboardProgress = await newDashboardProgress()
        let index = dashboardProgress.children?.firstIndex(where: { $0.parentId == dailyFireCard?.id })
        if let index {
            dashboardProgress.children?[index].completeTime = Temporal.DateTime.now()
            _ = await DashboardProgress.update(dashboardProgress)
            dailyFireStatus = .complete
        }
    }
    
    @MainActor
    func checkDailyFireStatus() {
        guard let dfCard = dashboardCards.first(where: { $0.order == 1 }) else { return }
        let progressItem = dashboardProgressItems.first(where: {
            return dfCard.id == $0.parentId
        })
        
        if progressItem?.completeTime != nil {
            dailyFireStatus = .complete
        } else {
            dailyFireStatus = .onDeck
        }
    }
    
    @MainActor
    func syncDashboardCards(context: ModelContext) async {
        let dashboardCard: DashboardCard? = await GrowthDayAPI.query(request: .getDashboardCard())
        let dashboardCards: [DashboardCardItemModel] = dashboardCard?.children?.elements.map {
            DashboardCardItemModel(from: $0)
        } ?? []
        
        if !dashboardCards.isEmpty {
            try? context.delete(model: DashboardCardItemModel.self)
            
            dashboardCards.forEach {
                context.insert($0)
            }
        }
    }
    
    @MainActor
    func syncDashboardProgress(context: ModelContext) async {
        let dashboardProgress = await DashboardProgress.get()
        
        if dashboardProgress != nil {
            updateProgressCache(dashboardProgress?.children, context: context)
        } else {
            let newDashboardProgress = await newDashboardProgress()
            _ = await DashboardProgress.create(newDashboardProgress)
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
    
    private func updateProgressCache(_ progressItems: [DashboardProgressItem]?, context: ModelContext) {
        let dashboardProgressItems = progressItems.map {
            return $0.map {
                DashboardProgressItemModel(from: $0)
            }
        } ?? []
        
        if !dashboardProgressItems.isEmpty {
            try? context.delete(model: DashboardProgressItemModel.self)
            dashboardProgressItems.forEach { context.insert($0) }
        } else {
            try? context.delete(model: DashboardProgressItemModel.self)
        }
    }
}
