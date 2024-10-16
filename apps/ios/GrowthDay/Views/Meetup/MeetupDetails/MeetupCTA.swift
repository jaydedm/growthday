import SwiftUI

struct MeetupCTA: View {
    @State private var isNotesModalPresented: Bool = false
    @Environment(MeetupViewModel.self) var viewModel
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    
    @State private var isDailyCallScreenPresented: Bool = false
    @AppStorage("MeetupGuidelinesAccepted") private var guidelinesAccepted = false
    @State var isGuidelinesModelPresented = false
    @State var isAttendingViewModelPresented = false
    
    var body: some View {
        if let meetup = viewModel.meetup {
            HStack {
                switch meetup.liveState {
                case .ended:
                    EmptyView()
                case .canceled:
                    EmptyView()
                case .live:
                    actionButton(title: "Join"){
                        if guidelinesAccepted {
                            Task {
                                await viewModel.joinMeetup()
                                isDailyCallScreenPresented = true
                            }
                        }else{
                            isGuidelinesModelPresented = true
                        }
                    }
                    AcceptMeetupGuidelinesView(isGuidelinesModelPresented: $isGuidelinesModelPresented, label: "Accept and Join"){
                        Task {
                            isGuidelinesModelPresented = false
                            await viewModel.joinMeetup()
                            isDailyCallScreenPresented = true
                        }
                    }
                default:
                    if viewModel.isHost ?? false {
                        actionButton(title: "Start"){
                            if guidelinesAccepted {
                                Task {
                                    await viewModel.startMeetup()
                                    isDailyCallScreenPresented = true
                                }
                            }else{
                                isGuidelinesModelPresented = true
                            }
                        }
                        
                        AcceptMeetupGuidelinesView(isGuidelinesModelPresented: $isGuidelinesModelPresented, label: "Accept and Start"){
                            Task {
                                isGuidelinesModelPresented = false
                                await viewModel.startMeetup()
                                isDailyCallScreenPresented = true
                            }
                        }
                    } else if viewModel.meetupRSPV == nil {
                        actionButton(title: "RSVP"){
                            if guidelinesAccepted {
                                Task {
                                    await viewModel.createMeetupRSVP()
                                    isAttendingViewModelPresented = true
                                }
                            }else{
                                isGuidelinesModelPresented = true
                            }
                        }
                        
                        AcceptMeetupGuidelinesView(isGuidelinesModelPresented: $isGuidelinesModelPresented,  label: "Accept and RSVP"){
                            Task {
                                isGuidelinesModelPresented = false
                                await viewModel.createMeetupRSVP()
                                isAttendingViewModelPresented = true
                            }
                        }
                    } else {
                        NavigationLink(destination: DailyCallPreviewScreen()){
                            Text("Test video")
                        }.buttonStyle(.primary)
                    }
                }
                
                
                
                if let url = viewModel.dailyRoomUrl, let token = viewModel.dailyJoinToken{
                    
                    NavigationLink(destination: DailyCallScreen(
                        entity: nil,
                        meetup: viewModel.meetup,
                        url: url,
                        token: token,
                        duration: Int((meetup.duration ?? 0) * 60.0) ,
                        isHost: viewModel.isHost ?? false,
                        shareUrl: meetup.shareUrl,
                        onleave: { endCall in
                            Task{
                                await viewModel.onLeave(endCall: endCall)
                            }
                        }), isActive: $isDailyCallScreenPresented  ){EmptyView()}
                }
                
                
            }
            .sheet(isPresented: $isAttendingViewModelPresented){
                AttendingMeetupView(meetup: meetup, onClose: {
                    isAttendingViewModelPresented = false
                })
                .presentationDragIndicator(.visible)
                .presentationDetents([.fraction(0.6)])
                .padding()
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
