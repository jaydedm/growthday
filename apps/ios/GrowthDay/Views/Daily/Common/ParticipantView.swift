import Daily
import SwiftUI

struct ParticipantView: View {
    let participant: DailyCallParticipant
    let shouldShowName: Bool
    let isScreen: Bool
    let showPortraitTile: Bool

    init(participant: DailyCallParticipant, shouldShowName: Bool = true, isScreen: Bool = false, showPortraitTile: Bool = false) {
        self.participant = participant
        self.shouldShowName = shouldShowName
        self.isScreen = isScreen
        self.showPortraitTile = showPortraitTile
    }


    var body: some View {
        ZStack {

            if !participant.hasVideo && !isScreen {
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
                } else if showPortraitTile {
                    DailyVideoView(
                        track: participant.videoTrack,
                        videoScaleMode: .fill
                    )
                    .aspectRatio(9 / 16, contentMode: .fill)
                } else {
                    // Remote participants are shown in square tiles and can be cropped.
                    DailyVideoView(
                        track: isScreen ? participant.screenTrack : participant.videoTrack,
                        videoScaleMode: isScreen ? VideoView.VideoScaleMode.fit : participant.videoScaleMode
                    )
                    .aspectRatio(isScreen ? 16/9 : 1, contentMode: isScreen ? .fit : .fill) // 16:9 for screen sharing
                }
            }

            .opacity((participant.hasVideo || isScreen) ? 1 : 0)

            VStack {
                Spacer()

                HStack(spacing: 0) {
                    HStack {
                        if isScreen{
                            Text("\(participant.username)'s screen")
                                .font(.system(size: 12))
                                .padding(.trailing, 4)
                        }
                        else{
                            Image(systemName: participant.hasAudio ? "mic.fill" : "mic.slash")
                                .frame(width: 24, height: 24)

                            if shouldShowName {
                                Text(participant.username)
                                    .font(.system(size: 12))
                                    .padding(.trailing, 4)
                            }
                        }
                        Spacer()
                    }
                    .padding(4)
                    .padding(.leading, 12)
                    .foregroundStyle(.white)
                    .background(.black.opacity(0.3))

                    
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
