import Foundation
import SwiftUI

struct WelcomeScreen: View {
    @Environment(AnalyticsService.self) private var analytics
     var body: some View {
        NavigationStack {
            VStack {
                GrowthDayLogo()
                    .frame(width: 191, height: 36)
                    .padding([.top], 40)
                    .foregroundColor(Color.orange)
                WelcomeCarousel()
                PickPlanButton()
                SignInButton()
            }.padding([.leading, .trailing], 24)
        }
     }
}

private struct WelcomeCarousel: View {
    @State var welcomeItems = getWelcomeItems()
    @State var selectedIndex = 0
    @Environment(AnalyticsService.self) private var analytics
    var body: some View {
        TabView(selection: $selectedIndex) {
            ForEach(0..<welcomeItems.count, id: \.self) { index in
                WelcomeCard(welcomeItem: welcomeItems[index])
                .tag(index)
                .onAppear {
                    analytics.track(
                        // TODO: Manually confirm that index is correct
                        event: ElementVisible(
                            id: "\(TestID.Carousels.welcomeCard)-\(String(welcomeItems[selectedIndex].id))",
                            type: .card,
                            index: index,
                            name: welcomeItems[index].title
                        )
                    )
                }
            }
        }
        .onChange(of: selectedIndex, initial: false) {
            analytics.track(
                event: Scroll(
                    id: TestID.Carousels.welcome,
                    type: .swipe
                )
            )
        }
        .onAppear {
            UIPageControl.appearance().currentPageIndicatorTintColor = .neutral900
            UIPageControl.appearance().pageIndicatorTintColor = .neutral200
        }
        .tabViewStyle(.page)
        .padding(.bottom, 60)
    }
}

private struct PickPlanButton: View {
    @Environment(AnalyticsService.self) private var analytics
    let buttonText = "Pick Your Plan"
    var body: some View {
        NavigationLink {
            SignUpScreen()
        } label : {
            HStack {
                Text(buttonText)
            }
        }
        .buttonStyle(.primary)
        .accessibilityIdentifier(TestID.Buttons.welcomePagePickPlanButton)
        .gesture(TapGesture().onEnded {
            analytics.track(
                event: Click(
                    id: TestID.Buttons.welcomePagePickPlanButton,
                    type: .button,
                    name: buttonText
                )
            )
        })
    }
}

private struct SignInButton: View {
    @Environment(AnalyticsService.self) private var analytics
    var body: some View {
        NavigationLink {
            SignInScreen()
        } label: {
            HStack {
                Text("Sign In")
            }
        }
        .buttonStyle(.ghost)
        .accessibilityIdentifier(TestID.Buttons.welcomePageSignInButton)
        .gesture(TapGesture().onEnded {
            analytics.track(
                event: Click(
                    id: TestID.Buttons.welcomePageSignInButton,
                    type: .button,
                    name: "Sign In"
                )
            )
        })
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
        }
    }
}

#Preview {
    WelcomeScreen()
}
