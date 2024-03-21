import Foundation
import SwiftUI

struct WelcomeScreen: View {
    @State var welcomeItems = getWelcomeItems()
    @Environment(Navigation.self) private var navigation
    @Environment(AnalyticsService.self) private var analytics
    
    func handlePickPlan() {
        analytics.track(event: Click(
            id: TestID.Buttons.welcomePagePickPlanButton,
            type: .button,
            name: "Pick Your Plan"
        ))
        
        navigation.navigate(screen: .signUp)
    }
    
    func handleSignIn() {
        analytics.track(event: Click(
            id: TestID.Buttons.welcomePageSignInButton,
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
             
            Button(action: handlePickPlan) {
                Text("Pick Your Plan")
            }
            .buttonStyle(.primary)
            .accessibilityIdentifier(TestID.Buttons.welcomePagePickPlanButton)
            
            Button(action: handleSignIn) {
                HStack {
                    Text("Sign In")
                }
            }
            .buttonStyle(.ghost)
            .accessibilityIdentifier(TestID.Buttons.welcomePageSignInButton)
        }.padding([.leading, .trailing], 24)
    }
}

func getWelcomeItems() -> [WelcomeItem] {
    return [
        WelcomeItem(id: 0, url: "https://d3f61nufdi54kf.cloudfront.net/public/Membership.png", title: String(localized: "Legendary Coaches and Speakers at Your Fingertips"), description: String(localized: "Brendon Burchard, Ed Mylett, Mel Robbins, and the top mindset and performance coaches in the world")),
        WelcomeItem(id: 1, url: "https://d3f61nufdi54kf.cloudfront.net/public/DailyFire.png", title: String(localized: "Daily Motivation"), description: String(localized: "Get a daily life-coaching audio from Brendon Burchard, the world’s #1 high-performance coach")),
        WelcomeItem(id: 2, url: "https://d3f61nufdi54kf.cloudfront.net/public/Striver.png", title: String(localized: "Personal Growth Tools"), description: String(localized: "Easy-to-use digital tools for journaling, goal setting and habit tracking")),
        WelcomeItem(id: 3, url: "https://d3f61nufdi54kf.cloudfront.net/public/Coaches.png", title: String(localized: "LIVE Classes Every Week"), description: String(localized: "Join live and on-demand classes from famous wellness experts, business mentors, and life coaches to stay motivated and growing"))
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
    @Environment (AnalyticsService.self) private var analytics
    
    func trackCardView() {
        analytics.track(event: ElementVisible(
            id: "\(TestID.Carousels.welcomeCard)-\(welcomeItem.id)",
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
}
