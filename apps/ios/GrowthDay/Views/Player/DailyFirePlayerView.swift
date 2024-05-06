import SwiftUI
import Amplify

struct DailyFirePlayer: View {
    @Environment(MediaPlayerModel.self) private var player
    @State var dailyFire: DailyFire
    @State var hasLikedDailyFire = false
    @State var likeCount = 672
    @State var commentCount = 24
    @State var shareCount = 320
    @State var isSharing = false
    
    func loadDailyFire() {
        if player.currentItem == nil {
            player.add(dailyFire.AVPlayerItems, playerMode: .hidden, autoPlay: false)            
        }
    }
    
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
                        Text(formatTime(seconds: duration)).font(.caption)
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
                    
                    ShareLink(item: URL(string: "https://app.growthday.com/dailyfire")!) {
                        ShareIcon()
                            .stroke(.white, lineWidth: 1)
                            .fill(.white.opacity(0))
                            .frame(width: 20, height: 20)
                        Text("\(shareCount)")
                            .typography(.captionSemibold)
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
            .onAppear(perform: loadDailyFire)

        }
        .clipShape(RoundedRectangle(cornerRadius: 8))
            .clipped()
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

#Preview {
    DailyFirePlayer(dailyFire: DailyFire(Entity(
        id: "df1234",
        entityType: .dailyfire,
        slugId: "test-slug",
        title: "Daily Fire",
        description: "It's the daily fire",
        publishAt: Temporal.Date(Date(), timeZone: TimeZone.current),
        validUntil: Temporal.Date(Date(), timeZone: TimeZone.current),
        entityVisibility: .public,
        shareContent: nil,
        playbackContents: nil,
        order: 0
    )))
}
