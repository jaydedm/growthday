import Combine
import Daily
import SwiftUI


struct GridLayoutView: View {
    @Environment(DailyParticipantViewModel.self) private var model
    @Namespace private var namespace: Namespace.ID

    private enum ViewID: Hashable {
        case tileSize
    }

    private let animation: Animation = .default

    var body: some View {
        Group {
            let grid = model.gridSize()

                HStack {
                    Spacer()

                    VStack(spacing: 8) {
                        Spacer()
                        ParticipantView(participant: model.localParticipant, shouldShowName: true)
                            .aspectRatio(9 / 16, contentMode: .fit)
                            .frame(minHeight: 160, maxHeight: 200)

                        ForEach(0 ..< grid.rowCount, id: \.self) { row in
                            HStack(spacing: 8) {
                                ForEach(0 ..< grid.columnCount, id: \.self) { column in
                                    let index = (row * grid.columnCount) + column
                                     if let participant = model.visibleParticipants[index] {
                                        ParticipantView(participant: participant, shouldShowName: true)
                                            .transition(.opacity.animation(animation))
                                            .aspectRatio(1, contentMode: .fit)
                                            .matchedGeometryEffect(
                                                id: participant.id,
                                                in: namespace,
                                                properties: .size
                                            )
                                    }
                                }
                            }
                            .matchedGeometryEffect(
                                id: ViewID.tileSize,
                                in: namespace,
                                properties: .size,
                                isSource: row == 0
                            )
                        }

                        Spacer()
                    }
                    .animation(animation, value: model.visibleParticipants)

                    Spacer()
                }


        }
        .background(.background)
    }
}
