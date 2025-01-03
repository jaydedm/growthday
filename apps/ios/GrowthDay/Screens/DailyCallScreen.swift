import SwiftUI


struct DailyCallScreen: View {
    var url: URL
    var token: String
    var shareUrl: String?
    var onleave: (_ endCall: Bool) -> Void
    var entity: Entity?
    var meetup: Meetup?
    var duration: Int
    var isHost: Bool
    
    
    private var dailyCallViewModel: DailyCallViewModel
    private var dailyParticipantViewModel: DailyParticipantViewModel
    
    init(entity: Entity? = nil, meetup: Meetup? = nil, url: URL, token: String, duration: Int = 0, isHost: Bool = false,shareUrl: String? = nil, onleave: @escaping (_ endCall: Bool) -> Void) {
        let callManager = DailyCallManager.live

        self.dailyCallViewModel = DailyCallViewModel(manager: callManager,  entity: entity, meetup: meetup, roomURL: url, token: token, duration: duration, isHost: isHost, shareUrl: shareUrl)
        self.dailyParticipantViewModel = DailyParticipantViewModel(manager: callManager)

        self.entity = entity
        self.meetup = meetup
        self.url = url
        self.token = token
        self.onleave = onleave
        self.duration = duration
        self.isHost = isHost
        self.shareUrl = shareUrl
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
        .onAppear {
            UIApplication.shared.isIdleTimerDisabled = true
        }
        .onDisappear {
            UIApplication.shared.isIdleTimerDisabled = false
        }
        .track("Daily Call")
    }
}
