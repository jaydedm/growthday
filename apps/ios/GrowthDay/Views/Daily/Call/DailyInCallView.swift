import SwiftUI

struct DailyInCallView: View {
    var onleave: (_ endCall: Bool) -> Void
    
    @Environment(DailyCallViewModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    
    @State var isLeaveActionSheetPresented = false
    @State var isParticipantListPresented = false
    
    var body: some View {
        VStack(spacing: 8) {
            DailyInCallHeader(isParticipantListPresented: $isParticipantListPresented)
            Spacer()
            GridLayoutView(isParticipantListPresented: $isParticipantListPresented)
            Spacer()
            DailyInCallBottomBar()
            if let meetupId = model.meetup?.id{
                MeetupStateView(meetupId: meetupId , onleave: leaveCall)
            }
        }
        .alert("Ready to finish the meetup?", isPresented:  $isLeaveActionSheetPresented) {
            Button("Leave Quietly", role: .cancel) {
                leaveCall()
            }
            Button("End Meetup", role: .destructive) {
                leaveCall(endCall: true)
            }
        } message: {
            Text("You'll end the meetup for everyone.")
        }
        .sheet(isPresented: $isParticipantListPresented) {
                    CallParticipantListView()
                        .presentationDragIndicator(.visible)
                }
                .toolbar {
                    callToolbar
                }
                .navigationBarBackButtonHidden(true)
    }
    
    
    
    private var callToolbar: some ToolbarContent {
        Toolbars.DailyCallToolbar(title: model.entity?.title ?? model.meetup?.title ?? "Meetup", onLeave: {
            if model.isHost == true {
                isLeaveActionSheetPresented = true
            } else {
                leaveCall()
            }
        })
    }
    
    private func leaveCall(endCall: Bool = false) {
        model.leaveButtonTapped()
        onleave(endCall)
        dismiss()
    }
    
    
}
