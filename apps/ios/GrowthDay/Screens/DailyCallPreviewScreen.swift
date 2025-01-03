import SwiftUI

struct DailyCallPreviewScreen: View {

    private var dailyCallModel: DailyCallViewModel
    
    init() {
        let callManager = DailyCallManager.live
        self.dailyCallModel = DailyCallViewModel(manager: callManager)
    }
    
    var body: some View {
        DailyCallPreviewView()
            .environment(dailyCallModel)
            .track("Daily Call Preview")
    }
}
