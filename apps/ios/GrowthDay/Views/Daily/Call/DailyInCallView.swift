import SwiftUI

struct DailyInCallView: View {
    var onleave: (_ endCall: Bool) -> Void
    
    @Environment(DailyCallViewModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    
    @State var isLeaveActionSheetPresented = false
    
    var body: some View {
        VStack(spacing: 8) {
            DailyInCallHeader()
            Spacer()
            GridLayoutView()
            Spacer()
            DailyInCallBottomBar()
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
        .sheet(isPresented:
                Binding(
                    get: { model.isParticipantListPresented},
                    set: { val in
                        model.isParticipantListPresented = val
                    }
                )) {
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
