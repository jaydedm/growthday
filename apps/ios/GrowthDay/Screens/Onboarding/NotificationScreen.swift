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
        @State var isOn: Bool = true
        
        ZStack {
            Color(UIColor(hexString: "#FBEADE")!).ignoresSafeArea()
            
            VStack(spacing: 0) {
                Image("notification_background")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .ignoresSafeArea()
                
                Spacer()
            }
            
            VStack(spacing: 24) {
                // App Icon
                Image("app_icon")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(width: 72, height: 72)
                    .padding(.top, 24)
                TitleView(
                    title: "Build High Performance Habits",
                    subtitle: "For the best results and consistent growth, we highly recommend enabling notifications. Together, we can help you hit milestones every day",
                    color: Color.black
                )
                
                VStack(
                    spacing: UIDevice.current.userInterfaceIdiom == .pad
                    ? 75 : 30
                ) {
                    ForEach(NotificationStep.allCases, id: \.self) { step in
                        HStack(alignment: .top, spacing: 16) {
                            // Icon
                            Image(step.icon)
                                .resizable()
                                .aspectRatio(contentMode: .fit)
                                .frame(width: 48, height: 48)
                            
                            Toggle(isOn: $isOn) {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(step.title)
                                        .font(.headline)
                                        .foregroundColor(.black)
                                    
                                    Text(step.description)
                                        .font(.body)
                                        .foregroundColor(.black)
                                        .fixedSize(
                                            horizontal: false, vertical: true)
                                }
                            }
                            .toggleStyle(SwitchToggleStyle(tint: .blue))
                            .overlay(
                                Color.clear
                                    .allowsHitTesting(false)
                            )
                        }
                    }
                }
                Spacer()
                
                VStack {
                    ActionButton(
                        text: "Next",
                        color: Color(
                            UIColor(hexString: "#0077F7")!),
                        asyncAction: handleNext)
                    
                    Button(
                        action: onComplete,
                        label: {
                            Text("Maybe Later")
                                .font(.footnote)
                                .fontWeight(.semibold)
                                .foregroundColor(.blue)
                        }
                    )
                }
            }
            .padding(.horizontal, 24)
        }
    }
    
    private func handleNext() async {
        // Using BrazeSDK request notification permission
        let permission = await BrazeService.requestNotificationPermission()
        
        onComplete()
    }
}

#Preview {
    NotificationScreen(onComplete: {})
}
