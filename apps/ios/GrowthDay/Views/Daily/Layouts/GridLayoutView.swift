import SwiftUI


struct GridLayoutView: View {
    @Environment(DailyParticipantViewModel.self) private var model
    @Binding var isParticipantListPresented: Bool

    private let animation: Animation = .default
    var body: some View {
        Group {
            if model.screenSharingParticipant != nil {
                ScreenSharingGridView(isParticipantListPresented: $isParticipantListPresented)
            } else {
                NonScreenSharingGridView(isParticipantListPresented: $isParticipantListPresented)
            }
        }
        .animation(animation)
    }
    
}

// Struct to represent grid layout properties based on the participant count
struct GridProperties {
    let rowCount: Int
    let columnCount: Int
    let shouldOverlayLocalParticipant: Bool
    var rowHeightRatio: CGFloat = 1.0  // Property to manage dynamic row height for screen sharing
}
