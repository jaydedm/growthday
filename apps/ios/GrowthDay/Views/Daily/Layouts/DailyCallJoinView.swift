import SwiftUI

struct DailyCallJoinView: View {
    @Environment(DailyCallViewModel.self) var model
    
    var body: some View {
        ZStack {
            VStack(spacing: 16) {
                DailyCallPreviewView()
                if model.roomURL != nil{
                    buttonView
                }
                Spacer()
            }
        }
    }
    
    private var buttonView: some View {
        Button("Start") {
            model.joinButtonTapped()
        }
        .buttonStyle(.primary, isDisabled: model.roomURL == nil)
        .disabled(model.roomURL == nil)
        .frame(maxWidth: .infinity)
        .padding(.horizontal, 16)
        .disabled(model.isJoining)
    }
}

