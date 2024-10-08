import Daily
import SwiftUI

struct ParticipantView: View {
    let participant: DailyCallParticipant
    let shouldShowName: Bool

    init(participant: DailyCallParticipant, shouldShowName: Bool = true) {
        self.participant = participant
        self.shouldShowName = shouldShowName
    }


    var body: some View {
        ZStack {

            if !participant.hasVideo {
                if initials.isEmpty {
                    Image(systemName: "video.slash.fill")
                        .frame(width: 40, height: 40)
                        .foregroundColor(.neutral900)
                }else{
                    Text(initials)
                        .font(.system(size: 24))
                        .foregroundColor(.white)
                        .frame(width: 48.0, height: 48.0)
                        .background(.gray)
                        .clipShape(Circle())
                        .padding(0)
                        .background(Circle().stroke(.black, lineWidth: 0))
                }

            }
            Group {
                if participant.isLocal {
                    // The local participant is shown without cropping.
                    DailyCameraPreviewView()
                        .aspectRatio(9 / 16, contentMode: .fit)
                } else {
                    // Remote participants are shown in square tiles and can be cropped.
                    DailyVideoView(
                        track: participant.videoTrack,
                        videoScaleMode: participant.videoScaleMode
                    )
                }
            }

            .opacity(participant.hasVideo ? 1 : 0)

            VStack {
                Spacer()

                HStack(spacing: 0) {
                    HStack {
                        Image(systemName: participant.hasAudio ? "mic.fill" : "mic.slash")
                            .frame(width: 24, height: 24)

                        if shouldShowName {
                            Text(participant.username)
                                .font(.system(size: 12))
                                .padding(.trailing, 4)
                        }
                    }
                    .padding(4)
                    .padding(.leading, 12)
                    .foregroundStyle(.white)
                    .background(.black.opacity(0.3))

                    Spacer()
                }
            }
        }
        .background(.neutral50)
        .cornerRadius(16)
        .padding(4)
    }

    private var initials: String {
        let components = participant.username.split(separator: " ")
        let firstInitial = components.first?.prefix(1).uppercased() ?? ""
        let secondInitial = components.dropFirst().first?.prefix(1).uppercased()
            ?? (components.first?.dropFirst().prefix(1).uppercased() ?? "")
        return "\(firstInitial)\(secondInitial)"
    }
}
