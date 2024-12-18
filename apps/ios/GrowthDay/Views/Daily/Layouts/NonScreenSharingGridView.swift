import SwiftUI

struct NonScreenSharingGridView: View {
    @Environment(DailyParticipantViewModel.self) private var model
    @Namespace private var namespace: Namespace.ID
    @Binding var isParticipantListPresented: Bool

    private let animation: Animation = .default
    var showPortraitTile: Bool  { model.participantsCount == 2 }
    
    var body: some View {
        Group {
            let grid = calculateGrid()
            
            ZStack {
                gridContent(grid)
                
                if model.participantsCount > DailyVisibleParticipantlimit.nonScreenSharing {
                    CallOtherParticipantsChip(count:  model.participantsCount - DailyVisibleParticipantlimit.nonScreenSharing, isParticipantListPresented: $isParticipantListPresented)
                }
                
                if grid.shouldOverlayLocalParticipant {
                    overlayLocalParticipant()
                }
            }
            .animation(animation, value: model.visibleParticipants)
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
                        
                        if model.participantsCount == 1 {
                            // Only Local Participant
                            ParticipantView(participant: model.localParticipant)
                                .transition(.opacity.animation(animation))
                                .aspectRatio(9 / 16, contentMode: .fit)
                                .matchedGeometryEffect(id: model.localParticipant.id, in: namespace, properties: .size)
                            
                        } else if index < model.visibleParticipants.count {
                            // Visible Participants
                            if let participant = model.visibleParticipants[index] {
                                ParticipantView(participant: participant, showPortraitTile: showPortraitTile)
                                    .transition(.opacity.animation(animation))
                                    .aspectRatio(showPortraitTile ? 9 / 16 : 1 , contentMode: .fit)
                                    .matchedGeometryEffect(id: participant.id, in: namespace, properties: .size)
                            }
                        } else if row == grid.rowCount - 1 && column == grid.columnCount - 1 && !grid.shouldOverlayLocalParticipant {
                            // Local Participant in Last Row and Last Column
                            ParticipantView(participant: model.localParticipant)
                                .transition(.opacity.animation(animation))
                                .aspectRatio(1, contentMode: .fit)
                                .matchedGeometryEffect(id: model.localParticipant.id, in: namespace, properties: .size)
                        }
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
    
    // MARK: - Grid Layout Calculation
    private func calculateGrid() -> GridProperties {
        let participantsCount = model.participantsCount
        
        switch participantsCount {
        case 1:
            return GridProperties(rowCount: 1, columnCount: 1, shouldOverlayLocalParticipant: false)
        case 2:
            return GridProperties(rowCount: 1, columnCount: 1, shouldOverlayLocalParticipant: true)
        case 3, 4:
            return GridProperties(rowCount: 2, columnCount: 2, shouldOverlayLocalParticipant: false)
        case 5, 6:
            return GridProperties(rowCount: 3, columnCount: 2, shouldOverlayLocalParticipant: false)
        case 7, 8:
            return GridProperties(rowCount: 4, columnCount: 2, shouldOverlayLocalParticipant: false)
        default:
            return GridProperties(rowCount: 4, columnCount: 2, shouldOverlayLocalParticipant: false)
        }
    }
}

