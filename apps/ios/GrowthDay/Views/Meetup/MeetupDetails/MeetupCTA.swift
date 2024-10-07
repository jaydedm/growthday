import SwiftUI

struct MeetupCTA: View {
    @State private var isNotesModalPresented: Bool = false
    @Environment(MeetupViewModel.self) var viewModel
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    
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
                        }
                    }
                default:
                    if viewModel.isHost ?? false {
                        actionButton(title: "Start"){
                            Task {
                                await viewModel.startMeetup()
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
