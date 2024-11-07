import SwiftUI

struct ScreenSharingGridView: View {
    @Environment(DailyParticipantViewModel.self) private var model
    @Namespace private var namespace: Namespace.ID
    @Binding var isParticipantListPresented: Bool

    @State private var isFullScreen = false
    private let animation: Animation = .default
    
    var body: some View {
        Group {
            ZStack {
                if isFullScreen {
                    // Full-screen mode: only display screen-sharing participant
                    fullScreenParticipantView()
                } else {
                    // Normal grid view
                    let grid = calculateGrid()
                    gridContent(grid)
                    
                    if model.participantsCount > DailyVisibleParticipantlimit.screenSharing {
                        CallOtherParticipantsChip(count:  model.participantsCount - DailyVisibleParticipantlimit.screenSharing, isParticipantListPresented: $isParticipantListPresented)
                    }
                    
                    if grid.shouldOverlayLocalParticipant {
                        overlayLocalParticipant()
                    }
                }
            }
            .animation(animation, value: isFullScreen)
        }
        .background(Color(.systemBackground))
    }
    
    @ViewBuilder
    private func gridContent(_ grid: GridProperties) -> some View {
        
        VStack(spacing: 8) {
            ForEach(0 ..< grid.rowCount, id: \.self) { row in
                HStack(spacing: 8) {
                    ForEach(0 ..< grid.columnCount, id: \.self) { column in
                        let index = (row * grid.columnCount) + column
                        // 1. Handle Screen Sharing Participant
                        if let screenSharingParticipant = model.screenSharingParticipant, row == 0 && column == 0 {
                            screenSharingParticipantView(screenSharingParticipant)
                            
                            // 2. Handle Local Participant (when there is only one participant)
                        } else if model.participantsCount == 1 {
                            ParticipantView(participant: model.localParticipant)
                                .transition(.opacity.animation(animation))
                                .aspectRatio(9 / 16, contentMode: .fit)
                                .matchedGeometryEffect(id: model.localParticipant.id, in: namespace, properties: .size)
                            
                            // 3. Handle Visible Participants after Screen Sharing
                        } else {
                            let visibleIndex = index - grid.columnCount // Adjust index after screen-sharing row
                            if visibleIndex < model.visibleParticipants.count, row > 0 {
                                if let participant = model.visibleParticipants[visibleIndex] {
                                    ParticipantView(participant: participant)
                                        .transition(.opacity.animation(animation))
                                        .aspectRatio(1, contentMode: .fit)
                                        .matchedGeometryEffect(
                                            id: participant.id,
                                            in: namespace,
                                            properties: .size
                                        )
                                }
                            }
                            // 4. Place Local Participant in Last Row When shouldOverlayLocalParticipant is false
                            else if row == grid.rowCount - 1 && column == grid.columnCount - 1 &&  !grid.shouldOverlayLocalParticipant {
                                ParticipantView(participant: model.localParticipant)
                                    .transition(.opacity.animation(animation))
                                    .aspectRatio(1, contentMode: .fit)
                                    .matchedGeometryEffect(
                                        id: model.localParticipant.id,
                                        in: namespace,
                                        properties: .size
                                    )
                            }
                        }
                    }
                }
            }
        }
    }
    
    private func screenSharingParticipantView(_ participant: DailyCallParticipant) -> some View {
        ZStack(alignment: .bottomTrailing) {
            ParticipantView(participant: participant, isScreen: true)
                .aspectRatio(16/9, contentMode: .fit)
            Button(action: {
                isFullScreen.toggle()
            }) {
                Image(systemName: isFullScreen ? "arrow.down.right.and.arrow.up.left" : "arrow.up.left.and.arrow.down.right")
                    .padding(10)
                    .background(Color.black.opacity(0.6))
                    .foregroundColor(.white)
                    .clipShape(Circle())
                    .padding(10)
            }
        }
    }
    
    private func fullScreenParticipantView() -> some View {
        GeometryReader { geometry in
            ZStack(alignment: .bottomTrailing) {
                if let screenSharingParticipant = model.screenSharingParticipant {
                    ParticipantView(participant: screenSharingParticipant, isScreen: true)
                        .aspectRatio(contentMode: .fill)
                        .frame(maxWidth: geometry.size.width, maxHeight: geometry.size.height)
                        .clipped()
                    Button(action: {
                        isFullScreen.toggle()
                    }) {
                        Image(systemName: "arrow.down.right.and.arrow.up.left")
                            .padding(10)
                            .background(Color.black.opacity(0.6))
                            .foregroundColor(.white)
                            .clipShape(Circle())
                            .padding(20)
                    }
                }
            }
        }
    }
    
    
    
    @ViewBuilder
    private func overlayLocalParticipant() -> some View {
        VStack {
            Spacer()
            HStack {
                Spacer()
                ParticipantView(participant: model.localParticipant, shouldShowName: false)
                    .aspectRatio(9 / 16, contentMode: .fit)
                    .frame(minHeight: 160, maxHeight: 200)
                    .background(Color(.systemBackground))
                    .cornerRadius(16)
                    .shadow(color: Color.black.opacity(0.2), radius: 4, x: 0, y: 2)
                    .transition(.opacity.animation(animation))
            }
            .padding([.bottom, .trailing], 16)
        }
    }
    
    private func calculateGrid() -> GridProperties {
        let participantsCount = model.participantsCount
        
        switch participantsCount {
        case 1:
            return GridProperties(rowCount: 1, columnCount: 1, shouldOverlayLocalParticipant: false)
        case 2:
            return GridProperties(rowCount: 2, columnCount: 2, shouldOverlayLocalParticipant: false, rowHeightRatio: 0.75)
        case 3, 4:
            return GridProperties(rowCount: 3, columnCount: 2, shouldOverlayLocalParticipant: false, rowHeightRatio: 0.5)
        default:
            return GridProperties(rowCount: 3, columnCount: 2, shouldOverlayLocalParticipant: false, rowHeightRatio: 0.5)
        }
    }
    
    
}
