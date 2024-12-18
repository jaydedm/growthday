import SwiftUI
import Amplify
import AVFoundation

struct DailyFirePlayer: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(GrowthLoop.self) private var growthLoop
    @Environment(Streaks.self) private var streaks
    @Environment(\.openURL) private var openUrl
    @Environment(\.modelContext) private var modelContext
    @Binding var dailyFire: DailyFire?
    @State private var hasLikedDailyFire = false
    @State private var socialProofModel = SocialProofModel()
    @State private var entityLikesModel = EntityLikesViewModel()
    @State private var duration: Double? = nil
    @State private var playbackIcon: String = "play.fill"
    
    var body: some View {
        ZStack {
            GeometryReader { geometry in
                Rectangle()
                    .fill(LinearGradient(
                        gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    ))
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .overlay {
                        Circle()
                            .fill(LinearGradient(
                                gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            ))
                            .frame(width: 350, height: 350)
                            .offset(x: -geometry.size.width / 2, y: -geometry.size.height * 0.65)
                        Circle()
                            .fill(LinearGradient(
                                gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            ))
                            .frame(width: 350, height: 350)
                            .offset(x: geometry.size.width / 2, y: geometry.size.height * 0.65)
                    }
                    .clipped()
                    .contentShape(Rectangle())
            }
            
            VStack(alignment: .leading) {
                VStack(alignment: .leading) {
                    Spacer(minLength: 12)
                    
                    HStack(alignment: .top) {
                        VStack(alignment: .leading) {
                            HStack {
                                Text("Your Daily")
                                    .typography(.heading5)
                                    .padding(.trailing, -4)
                                Text("🔥")
                                    .baselineOffset(6)
                            }
                            Text(dailyFire?.title ?? "")
                                .typography(.body)
                        }
                        
                        Spacer()
                        
                    }
                    .padding([.leading, .trailing], 12)
                    
                    Spacer(minLength: 8)
                    
                    HStack {
                        Button(action: handlePlayPause) {
                            SwiftUI.Image(systemName: playbackIcon)
                                .padding(.leading, 4)
                                .frame(width: 16, height: 16)
                                .tint(.iconPrimary)
                        }
                        
                        Spacer()
                        
                        if let duration {
                            let time = Formatters.toPlaybackTime(seconds: duration)
                            Text(time).font(.caption)
                        }
                    }.padding([.leading, .trailing], 12)
                    
                    Spacer(minLength: 16)
                    
                    ProgressView(value: 0, total: 1)
                        .progressViewStyle(DailyFireProgressViewStyle())
                        .padding([.leading, .trailing], 12)
                    
                    Spacer(minLength: 14)
                    
                }
                .clipped()
                .contentShape(Rectangle())
                .onTapGesture {
                    handlePlayPause()
                }
                
                actionView()
                Spacer(minLength: 12)
                
                if let description = dailyFire?.description {
                    descriptionView(description)
                }
            }
            .foregroundColor(.white)
        }
        .id(DeepLinks.dailyFire.rawValue)
        .clipShape(RoundedRectangle(cornerRadius: 8))
        .clipped()
        .contentShape(Rectangle())
        .onChange(of: player.isPlaying) { updatePlaybackIcon() }
        .onChange(of: player.currentItem?.entityType) { updatePlaybackIcon() }
        .contentShape(Rectangle())
        .onDisappear {
            if player.currentItem?.entityType == .dailyfire && player.isPlaying && player.mode == .hidden {
                player.mode = .minimized
            }
        }
        .onChange(of: dailyFire?.id) {
            if let dailyFire {
                Task {
                    await socialProofModel.getOrCreate(dailyFire.id)
                    if let url = URL(string: dailyFire.assets?.items.first?.locator ?? "") {
                        let asset = AVAsset(url: url)
                        let _duration = try? await asset.load(.duration).seconds
                        
                        withAnimation {
                            duration = _duration
                        }
                    }
                }
            }
        }
    }
    
    @ViewBuilder
    private func actionView() -> some View {
        HStack {
            Spacer()
            EntityLikesView(
                socialProofModel: socialProofModel,
                entityLikesViewModel: entityLikesModel,
                themeVariant: .white
            )
            Spacer(minLength: 66)
            
            
            HStack{
                ChatIcon()
                    .stroke(.white, lineWidth: 1)
                    .fill(.white.opacity(0))
                    .frame(width: 20, height: 20)
                
                if let commentsCount = socialProofModel.socialProof?.commentsCount, commentsCount > 0 {
                    Text("\(commentsCount)")
                        .typography(.captionSemibold)
                } else {
                    Text("0")
                        .typography(.captionSemibold)
                }
            }
            .contentShape(Rectangle())
            .onTapGesture {
                handleExpandPlayer()
            }
            
            Spacer(minLength: 66)
            
            if(dailyFire?.id != "" ){
                ShareLink(item: URL(string: "https://app.growthday.com/campaign/daily-fire")!, preview: SharePreview("Listen to Brendon Burchard\'s Daily Life Coaching Audio!", image: SwiftUI.Image("GrowthDayOrangLogo"))){
                    ShareIcon()
                        .stroke(.white, lineWidth: 1)
                        .fill(.white.opacity(0))
                        .frame(width: 20, height: 20)
                    if let sharesCount = socialProofModel.socialProof?.sharesCount, sharesCount > 0 {
                        Text("\(sharesCount)")
                            .typography(.captionSemibold)
                    } 
                }.simultaneousGesture(TapGesture().onEnded {
                    handleShareIconTapped(entityId: dailyFire?.id)
                })
            }
            Spacer()
        }.padding([.leading, .trailing], 12)
    }
    
    @ViewBuilder
    private func descriptionView(_ description: String) -> some View {
        VStack(alignment: .center) {
            Rectangle()
                .fill(.white.opacity(0.4))
                .frame(height: 1)
            
            VStack {
                Spacer()
                RichTextReaderView(
                    Binding(
                        get: { description },
                        set: { _ in }
                    ),
                    foregroundColor: .white,
                    linkColor: .white
                )
                .multilineTextAlignment(.center)
                .lineLimit(2)
                .allowsHitTesting(true)
                .environment(\.openURL, OpenURLAction(handler: handleDescriptionLink))
                
                Spacer()
            }
        }
        .background(.ultraThinMaterial.opacity(0.8))
        .clipped()
    }
    
    private func updatePlaybackIcon() {
        if player.isPlaying && player.currentItem?.entityType == .dailyfire {
            playbackIcon =  "pause.fill"
        } else {
            playbackIcon = "play.fill"
        }
    }
    
    private func handleDescriptionLink(_ url: URL) -> OpenURLAction.Result {
        var path = url.relativePath.dropFirst()
                            
        if url.host() == "app.growthday.com",
           let newUrl = URL(string: "growthday://\(path)") {
            openUrl(newUrl)
        }
        
        return .handled
    }
    
    
    func handlePlayPause() {
        if player.currentItem?.entityType == .dailyfire {
            player.togglePlayPause()
            return
        }
        
        if let dailyFire {
            dailyFire.action(context: SearchContext(player: player))
            growthLoop.trackTaskProgress(.dailyFire, status: .taskStart)
        }
    }
    
    func handleExpandPlayer() {
        if player.currentItem?.entityType == .dailyfire{
            withAnimation {
                player.mode = .portrait
            }
            return
        }
        
        if let dailyFire {
            player.add(dailyFire.AVPlayerItems, playerMode: .portrait, autoPlay: false)
        }
    }
    
    func handleShareIconTapped(entityId: String?) {
        guard let entityId else { return }
        
        Analytics.track(event: Click(
            id: entityId,
            type: .button,
            name: "Share"
        ))
        
        socialProofModel.incrementShareCount()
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

struct DailyFireBackground: View {
    @Environment(MediaPlayerModel.self) private var player
    @State var heightMultiplier = 0.6
    @State var widthMultiplier = 1.5
    
    var body: some View {
        GeometryReader { geometry in
            Rectangle()
                .fill(LinearGradient(
                    gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                ))
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .overlay {
                    Circle()
                        .fill(LinearGradient(
                            gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ))
                        .frame(width: 350, height: 350)
                        .offset(x: -geometry.size.width / widthMultiplier, y: -geometry.size.height * heightMultiplier)
                    Circle()
                        .fill(LinearGradient(
                            gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ))
                        .frame(width: 350, height: 350)
                        .offset(x: geometry.size.width / widthMultiplier, y: geometry.size.height * heightMultiplier)
                }
                .clipped()
                .onChange(of: player.mode, {
                    withAnimation {
                        switch player.mode {
                        case .landscapeFocused:
                            heightMultiplier = 0.45
                            widthMultiplier = 2.0
                        case .portraitFocused:
                            heightMultiplier = 0.45
                            widthMultiplier = 2.0
                        default:
                            heightMultiplier = 0.6
                            widthMultiplier = 1.5
                        }
                    }
                })
        }
    }
}
