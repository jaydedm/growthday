import SwiftUI

struct EventLiveStateView: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    
    @State private var eventLiveStateViewModel = EventLiveStateViewModel()
    
    var body: some View {
        VStack{
            if eventLiveStateViewModel.event?.liveState == .ended  {
                EventEndedBannerView()
            }
        }
        .onDisappear{
            eventLiveStateViewModel.onUpdateSubscription?.cancel()
        }
        .task{
            if let eventId = player.currentItem?.entityId{
                await eventLiveStateViewModel.loadEvent(eventId: eventId)
                 eventLiveStateViewModel.subscribeToEventUpdateEvents(parentId: eventId)
                
            }
        }.onChange(of: eventLiveStateViewModel.event?.liveState){
            if eventLiveStateViewModel.event?.liveState == .ended  {
                player.pause()
            }
        }.onChange(of: player.isPlaying){
            if  player.isPlaying && eventLiveStateViewModel.event?.liveState == .ended  {
                player.pause()
            }
        }
    }
}

