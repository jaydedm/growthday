import SwiftUI


struct DailyCallScreen: View {
    var url: URL
    var token: String
    var onleave: (_ endCall: Bool) -> Void
    var entity: Entity
    var duration: Int
    var isHost: Bool
    
    
    private var dailyCallViewModel: DailyCallViewModel
    private var dailyParticipantViewModel: DailyParticipantViewModel
    
    init(entity: Entity, url: URL, token: String, duration: Int = 0, isHost: Bool = false, onleave: @escaping (_ endCall: Bool) -> Void) {
        let callManager = DailyCallManager.live
        
        self.dailyCallViewModel = DailyCallViewModel(manager: callManager,  entity: entity, roomURL: url, token: token, duration: duration, isHost: isHost)
        self.dailyParticipantViewModel = DailyParticipantViewModel(manager: callManager)
        
        self.entity = entity
        self.url = url
        self.token = token
        self.onleave = onleave
        self.duration = duration
        self.isHost = isHost
    }
    
    var body: some View {
        Group {
            if dailyCallViewModel.isInCall {
                DailyInCallView(onleave: onleave)
                    .environment(dailyParticipantViewModel)
            } else {
                DailyCallJoinView()
            }
        }
        .animation(.easeInOut, value: dailyCallViewModel.isInCall)
        .transition(.opacity)
        .environment(dailyCallViewModel)
        
    }
}
