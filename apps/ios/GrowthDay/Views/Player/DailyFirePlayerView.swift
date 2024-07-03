import SwiftUI
import Amplify

struct DailyFirePlayer: View {
    @Environment(MediaPlayerModel.self) private var player
    @State var dailyFire: DailyFire
    @State var hasLikedDailyFire = false
    @State var likeCount = 672
    @State var commentCount = 24
    @StateObject private var socialProofModel = SocialProofModel()

    func handleLike() {
        withAnimation {
            likeCount = hasLikedDailyFire ? likeCount - 1 : likeCount + 1
            hasLikedDailyFire.toggle()
        }
    }

    func handleExpandPlayer() {
        withAnimation {
            player.mode = .portrait
        }
    }

    var body: some View {
        ZStack {
            Rectangle()
                .fill(LinearGradient(
                    gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                ))
                .frame(height: 190)
                .overlay {
                    Circle()
                        .fill(LinearGradient(
                            gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ))
                        .frame(width: 350, height: 350)
                        .offset(x: 140,y: 130)
                }


            VStack(alignment: .leading) {
                Spacer(minLength: 12)

                HStack(alignment: .top) {
                    VStack(alignment: .leading) {
                        Text(dailyFire.title)
                            .typography(.heading5)
                        if let description = dailyFire.description {
                            Text(.init(description))
                                .tint(.white)
                                .typography(.caption)
                        }
                    }
                    Spacer()
                    Button(action: handleExpandPlayer) {
                        SwiftUI.Image(systemName: "arrow.down.left.and.arrow.up.right")
                            .fontWeight(.light)
                            .frame(width: 16, height: 16)
                    }
                }
                    .padding([.leading, .trailing], 12)

                Spacer(minLength: 8)

                HStack {
                    Button(action: player.togglePlayPause) {
                        SwiftUI.Image(systemName: player.isPlaying ? "pause.fill" : "play.fill")
                            .padding(.leading, 4)
                            .frame(width: 16, height: 16)
                            .tint(.iconPrimary)
                    }
                    Spacer()

                    if let duration = player.currentItem?.duration {
                        let time = Formatters.toPlaybackTime(seconds: duration)
                        Text(time).font(.caption)
                    }
                }.padding([.leading, .trailing], 12)

                Spacer(minLength: 16)

                if let duration = player.currentItem?.duration {
                    ProgressView(value: player.sliderPosition.wrappedValue, total: duration)
                        .progressViewStyle(DailyFireProgressViewStyle())
                        .padding([.leading, .trailing], 12)
                }

                Spacer(minLength: 14)

                HStack {
                    Spacer()
                    Button(action: handleLike) {
                        SwiftUI.Image(systemName: hasLikedDailyFire ? "heart.fill" : "heart")
                            .fontWeight(.light)
                            .frame(width: 20, height: 20)
                        Text("\(likeCount)")
                            .typography(.captionSemibold)
                    }
                    Spacer(minLength: 66)
                    ChatIcon()
                        .stroke(.white, lineWidth: 1)
                        .fill(.white.opacity(0))
                        .frame(width: 20, height: 20)
                    Text("\(commentCount)")
                        .typography(.captionSemibold)
                    Spacer(minLength: 66)

                    if(dailyFire.slugId != "" ){
                        ShareLink(item: URL(string: "https://app.growthday.com/dailyfire")!, preview: SharePreview("Listen to Brendon Burchard\'s Daily Life Coaching Audio!", image: SwiftUI.Image("GrowthDayOrangLogo"))){
                            ShareIcon()
                                .stroke(.white, lineWidth: 1)
                                .fill(.white.opacity(0))
                                .frame(width: 20, height: 20)
                            if let sharesCount = socialProofModel.socialProof?.sharesCount, sharesCount > 0 {
                                Text("\(sharesCount)")
                                    .typography(.captionSemibold)
                            } else {
                                Text("")
                            }
                        }.simultaneousGesture(TapGesture().onEnded {
                            handleShareIconTapped(entityId: dailyFire.slugId)
                        }).onAppear {
                            Task {
                                await socialProofModel.fetchSocialProof(parentId: dailyFire.slugId)
                            }
                        }
                    }
                    Spacer()
                }.padding([.leading, .trailing], 12)

                Spacer(minLength: 12)

                ZStack(alignment: .center) {
                    Rectangle()
                        .fill(.white.opacity(0.4))
                        .frame(height: 1)
                        .offset(y: -22)
                    Text("Join us LIVE today!")
                        .typography(.subHeading2)
                    Rectangle()
                        .fill(.white.opacity(0.24))
                }
                .frame(height: 44)
                .clipped()
            }
            .frame(height: 190)
            .foregroundColor(.white)
            .onAppear(perform: { dailyFire.action(context: SearchContext(player: player)) })

        }
        .clipShape(RoundedRectangle(cornerRadius: 8))
            .clipped()
    }

    func handleShareIconTapped(entityId: String) {
        Analytics.track(event: Click(
            id: entityId,
            type: .button,
            name: "Share"
        ))
        Task {
            await socialProofModel.incrementShareCount(parentId: entityId)
        }
    }
}

struct DailyFireProgressViewStyle: ProgressViewStyle {
    func makeBody(configuration: Configuration) -> some View {
        ProgressView(configuration)
            .frame(height: 1)
            .background(.white.opacity(0.6))
            .tint(.white)
            .clipped()
    }
}
