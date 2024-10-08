import SwiftUI

struct MeetupCTA: View {
    @State private var isNotesModalPresented: Bool = false
    @Environment(MeetupViewModel.self) var viewModel
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    
    @State private var isDailyCallScreenPresented: Bool = false
    
    var body: some View {
        HStack {
            if let meetup = viewModel.meetup {
                switch meetup.liveState {
                case .ended:
                    EmptyView()
                case .live:
                    actionButton(title: "Join"){
                        Task {
                            await viewModel.joinMeetup()
                            isDailyCallScreenPresented = true
                        }
                    }
                default:
                    if viewModel.isHost ?? false {
                        actionButton(title: "Start"){
                            Task {
                                await viewModel.startMeetup()
                                isDailyCallScreenPresented = true
                            }
                        }
                    } else if viewModel.meetupRSPV == nil {
                        actionButton(title: "RSVP"){
                            Task {
                                await viewModel.createMeetupRSVP()
                            }
                        }
                    } else {
                        NavigationLink(destination: DailyCallPreviewScreen()){
                            Text("Test video")
                        }.buttonStyle(.primary)
                    }
                }
                
                
                if let url = viewModel.dailyRoomUrl, let token = viewModel.dailyJoinToken{
                    let entity = Entity(slugId: meetup.slugId,
                                        entityType: meetup.entityType,
                                        title: meetup.title,
                                        description: meetup.description,
                                        liveState: meetup.liveState,
                                        visibility: meetup.visibility,
                                        authorPublicProfileId: meetup.authorPublicProfileId)
                    
                    NavigationLink(destination: DailyCallScreen(
                        entity: entity,
                        url: url,
                        token: token,
                        duration: (meetup.duration ?? 0) * 60,
                        isHost: viewModel.isHost ?? false,
                        onleave: { endCall in
                            Task{
                                await viewModel.onLeave(endCall: endCall)
                            }
                        }), isActive: $isDailyCallScreenPresented  ){EmptyView()}
                }
                
            }
        }
    }
    
    
    private func actionButton(title: String, action: @escaping () -> Void) -> some View {
        Button(title, action: {
            Task { action() }
        })
        .buttonStyle(.primary, isDisabled:  viewModel.rsvpLoading)
        .disabled( viewModel.rsvpLoading)
    }
    
}
