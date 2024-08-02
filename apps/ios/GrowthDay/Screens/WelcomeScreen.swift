import Foundation
import SwiftUI

struct WelcomeScreen: View {
    @State var welcomeItems = getWelcomeItems()
    @Environment(Navigation.self) private var navigation
    
    func handlePickPlan() {
        Analytics.track(event: Click(
            id: Identifiers.Screens.Welcome.PickPlanButton,
            type: .button,
            name: "Pick Your Plan"
        ))
        
        navigation.navigate(screen: .signUp)
    }
    
    func handleSignIn() {
        Analytics.track(event: Click(
            id: Identifiers.Screens.Welcome.SignInButton,
            type: .button,
            name: "Sign In"
        ))
        
        navigation.navigate(screen: .signIn)
    }
    
     var body: some View {
        VStack {
            GrowthDayLogo()
                .frame(width: 191, height: 36)
                .padding([.top], 40)
                .foregroundColor(.accent)
            
            TabView {
                ForEach(welcomeItems, id: \.id) { item in
                    WelcomeCard(welcomeItem: item)
                }
            }
            .onAppear {
                UIPageControl.appearance().currentPageIndicatorTintColor = .neutral900
                UIPageControl.appearance().pageIndicatorTintColor = .neutral200
            }
            .tabViewStyle(.page)

            Spacer(minLength: 32)
             
            Button("Pick Your Plan", action: handlePickPlan)
            .buttonStyle(.primary)
            .accessibilityIdentifier(Identifiers.Screens.Welcome.PickPlanButton)
            
            Button("Sign In", action: handleSignIn)
            .buttonStyle(.ghost)
            .accessibilityIdentifier(Identifiers.Screens.Welcome.SignInButton)
        }.padding([.leading, .trailing], 24)
    }
}

func getWelcomeItems() -> [WelcomeItem] {
    return [
        WelcomeItem(id: 0, url: "https://cdn.growthday.com/images/280d44ab1e9f79b5cce2dd4f58f5fe91f0fbacdac9f7447dffc318ceb79f2d02/419ec0fc-6b09-4155-a2ee-8c36d840bffe.png", title: String(localized: "Legendary Coaches and Speakers at Your Fingertips"), description: String(localized: "Brendon Burchard, Ed Mylett, Mel Robbins, and the top mindset and performance coaches in the world")),
        WelcomeItem(id: 1, url: "https://cdn.growthday.com/images/280d44ab1e9f79b5cce2dd4f58f5fe91f0fbacdac9f7447dffc318ceb79f2d02/ef25c2ea-522a-4d3f-aab3-c9a76a3c0833.png", title: String(localized: "Daily Motivation"), description: String(localized: "Get a daily life-coaching audio from Brendon Burchard, the world’s #1 high-performance coach")),
        WelcomeItem(id: 2, url: "https://cdn.growthday.com/images/280d44ab1e9f79b5cce2dd4f58f5fe91f0fbacdac9f7447dffc318ceb79f2d02/1b8dea5b-3893-4acd-b726-112a08c05b13.png", title: String(localized: "Personal Growth Tools"), description: String(localized: "Easy-to-use digital tools for journaling, goal setting and habit tracking")),
        WelcomeItem(id: 3, url: "https://cdn.growthday.com/images/280d44ab1e9f79b5cce2dd4f58f5fe91f0fbacdac9f7447dffc318ceb79f2d02/3045b95b-c522-4b24-b6ae-f932955a96f5.png", title: String(localized: "LIVE Classes Every Week"), description: String(localized: "Join live and on-demand classes from famous wellness experts, business mentors, and life coaches to stay motivated and growing"))
    ]
}

struct WelcomeItem {
    var id: Int
    var url: String
    var title: String
    var description: String
}

struct WelcomeCard: View {
    let welcomeItem: WelcomeItem
    
    func trackCardView() {
        Analytics.track(event: ElementVisible(
            id: "\(Identifiers.Screens.Welcome.welcomeCard)-\(welcomeItem.id)",
            type: .card,
            index: welcomeItem.id,
            name: welcomeItem.title
        ))
    }
    
    var body: some View {
        VStack {
            AsyncImage(url: URL(string: welcomeItem.url)) { image in
                    image
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                } placeholder: { ProgressView() }
                .frame(maxWidth: 280, maxHeight: 280)
                .clipped()
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .padding([.trailing, .leading], 20)
                .padding(.bottom, 16)
            Group {
                Text(welcomeItem.title)
                    .typography(.heading3)
                    .padding(.bottom, 12)
                Text(welcomeItem.description)
                    .typography(.bodySmall)

            }.padding([.trailing, .leading], 12).multilineTextAlignment(.center)
        }.onAppear(perform: trackCardView)
    }
}

#Preview {
    WelcomeScreen()
        .environment(Navigation())
}
