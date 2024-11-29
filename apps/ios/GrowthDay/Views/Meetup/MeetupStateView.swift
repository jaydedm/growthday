import SwiftUI

struct MeetupStateView: View {
    
    @State private var meetupStateViewModel = MeetupStateViewModel()
    var meetupId: String
    var onleave: (_ endCall: Bool) -> Void
    
    var body: some View {
        VStack{
            
        }
        .onDisappear{
            meetupStateViewModel.onUpdateSubscription?.cancel()
        }
        .task{
            await meetupStateViewModel.loadMeetup(meetupId: meetupId)
            meetupStateViewModel.subscribeToMeetupUpdateEvents(parentId: meetupId)
        }.onChange(of: meetupStateViewModel.meetup?.liveState){
            if meetupStateViewModel.meetup?.liveState == .ended  {
                onleave(false)
            }
        }
    }
}

