import Daily
import SwiftUI

struct CallParticipantListView: View {
    @Environment(DailyParticipantViewModel.self) private var model

    var isLocalParticipantOwner: Bool {
        return model.localParticipant.isOwner
    }

    var isLocalParticipantAdmin: Bool {
        return model.localParticipant.canAdmin?.contains(.participants) == true
    }

    @ViewBuilder
    private func participantDetailView(for participant: DailyCallParticipant) -> some View {
        HStack {
            Text(participant.isLocal ? "\(participant.username) (You)" : participant.username)

            Spacer()

            Image(systemName: participant.hasAudio ? "mic.fill" : "mic.slash.fill")
                .foregroundColor(participant.hasAudio ? .primary : .red)

            if !participant.isLocal && ( isLocalParticipantOwner || isLocalParticipantAdmin) {
                Menu {
                    if participant.hasAudio {
                        Button(action: {
                            Task {
                                await model.muteParticipant(participant.participantId)
                            }
                        }) {
                            Text("Mute")
                                .typography(.button)
                        }
                    }
                    Button(action: {
                        Task {
                            await model.removeParticipant(participant.participantId)
                        }
                    }) {
                        Text("Remove")
                            .typography(.button)
                    }
                    .foregroundColor(.red)
                } label: {
                    Image(systemName: "ellipsis")
                        .foregroundColor(.textPrimary)
                        .rotationEffect(.degrees(-90))
                        .contentShape(Rectangle())
                }
            }
        }
    }

    var body: some View {
        VStack {
            HStack {
                Spacer()
                Text("Participants- \(model.participantsCount)")
                    .typography(.heading3)
                    .padding()
                Spacer()
            }

            List {
                participantDetailView(for: model.localParticipant)

                ForEach(model.remoteParticipants) { participant in
                    participantDetailView(for: participant)
                }
            }
            .id(UUID())
            .listStyle(.plain)
        }
    }
}
