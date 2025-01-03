import SwiftUI

enum NotificationStep: CaseIterable {
    case dailyStreaks
    case eventReminders
    case eveningReview
    
    var title: String {
        switch self {
        case .dailyStreaks:
            return "Daily Streaks"
        case .eventReminders:
            return "Event Reminders"
        case .eveningReview:
            return "Evening Review"
        }
    }
    
    var description: String {
        switch self {
        case .dailyStreaks:
            return "Start your day strong with timely prompts to hit your goals."
        case .eventReminders:
            return "Never miss a learning opportunity or live event again."
        case .eveningReview:
            return "Reflect and reinforce progress at the perfect time."
        }
    }
    
    var icon: String {
        switch self {
        case .dailyStreaks:
            return "notification_daily_fire"
        case .eventReminders:
            return "notification_events"
        case .eveningReview:
            return "notification_reminder"
        }
    }
}

struct NotificationScreen: View {
    var onComplete: () -> Void
    
    var body: some View {
        VStack {
            Spacer()
            
            Image("app_icon")
                .resizable()
                .aspectRatio(contentMode: .fit)
                .frame(width: 128, height: 128)
            
            VStack(spacing: 8) {
                Text("Build High Performance Habits")
                    .typography(.heading2)
                
                Text("For the best results and consistent growth, we highly recommend enabling notifications. Together, we can help you hit milestones every day")
                    .typography(.body)
            }
            .multilineTextAlignment(.center)
            .foregroundStyle(.black.opacity(0.96))
            .padding(.bottom, 24)
            
            ForEach(NotificationStep.allCases, id: \.self) { step in
                HStack(alignment: .top, spacing: 16) {
                    Image(step.icon)
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .frame(width: 48, height: 48)
                    
                    VStack(alignment: .leading, spacing: 4) {
                        Text(step.title)
                            .font(.headline)
                            .foregroundColor(.black)
                        
                        Text(step.description)
                            .typography(.bodySmall)
                            .foregroundColor(.black)
                    }
                    
                    Spacer()
                }
            }
            
            Spacer(minLength: 12)
        
            ActionButton(
                text: "Next",
                color: Color(
                    UIColor(hexString: "#0077F7")!),
                asyncAction: handleNext)
            
            Button(
                action: skip,
                label: {
                    Text("Maybe Later")
                }
            )
            .buttonStyle(.inline)
            .padding(.bottom, 24)
        }
        .padding(.horizontal, 16)
        .background {
            Color(UIColor(hexString: "#FBEADE")!).ignoresSafeArea()
            
            VStack(spacing: 0) {
                Image("notification_background")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .ignoresSafeArea()
                
                Spacer()
            }
        }
        .onAppear{
            Analytics.screen(Identifiers.Screens.Onboarding.notificationPage)
        }
        .track("Enable Notifications")
    }
    
    private func skip() {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.Onboarding.notificationSkipButton,
                type: .text,
                parentId: Identifiers.Screens.Onboarding.notificationPage,
                name: "Maybe Later"
            )
        )
        onComplete()
    }
    private func handleNext() async {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.Onboarding.notificationNextButton,
                type: .button,
                parentId: Identifiers.Screens.Onboarding.notificationPage,
                name: "Next"
            )
        )
        
        // Using BrazeSDK request notification permission
        let permission = await BrazeService.requestNotificationPermission()
        
        onComplete()
    }
}

#Preview {
    NotificationScreen(onComplete: {})
}
