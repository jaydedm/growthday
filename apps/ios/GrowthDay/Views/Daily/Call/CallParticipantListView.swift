import Daily
import SwiftUI


struct CallParticipantListView: View {
    @Environment(DailyParticipantViewModel.self) private var model
    private struct ParticipantDetailView: View {
        let participant: DailyCallParticipant

        var body: some View {
            HStack {
                Text(participant.isLocal ? "\(participant.username) (You)" : participant.username)

                Spacer()

                Image(systemName: participant.hasAudio ? "mic.fill" : "mic.slash.fill")
                    .foregroundColor(participant.hasAudio ? .primary : .red)
            }
        }
    }

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Spacer()
                Text("Participants: \(model.participantsCount)")
                Spacer()

            }
            .padding(.vertical)

            List {
                ParticipantDetailView(participant: model.localParticipant)
                    .listRowInsets(EdgeInsets(top: 0, leading: 24, bottom: 0, trailing: 24))
                    .listRowSeparator(.hidden)

                ForEach(model.remoteParticipants) { ParticipantDetailView(participant: $0) }
                    .listRowInsets(EdgeInsets(top: 0, leading: 24, bottom: 0, trailing: 24))
                    .listRowSeparator(.hidden)
            }
            .listStyle(.plain)
        }
    }
}
