import SwiftUI

struct TrialStartScreen: View {
    var onComplete: () -> Void

    private let trialSteps = [
        (
            title: "Today",
            description:
                "Unlock our full suite of tools, Brendon AI, LIVE coaching, and on-demand courses.",
            icon: "lock"
        ),
        (
            title: "In 6 days",
            description:
                "We'll send you a reminder that your trial is ending soon.",
            icon: "bell"
        ),
        (
            title: "In 7 days",
            description: "You'll be charged, cancel anytime before.",
            icon: "star"
        ),
    ]

    var body: some View {
        ZStack {
            Color.white.ignoresSafeArea()

            VStack(spacing: 24) {
                // App Icon
                Image("app_icon")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(width: 72, height: 72)
                    .padding(.top, 24)
                TitleView(
                    title: "Your 7 day trial has started",
                    subtitle: "First 7 days free, cancel anytime",
                    color: Color.black
                )
                
                // Timeline Section
                ZStack(alignment: .leading) {
                    // Arrow background
                    Image("arrow")
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .frame(width: 55)
                        .offset(x: -4)

                    // Steps content
                    VStack(
                        spacing: UIDevice.current.userInterfaceIdiom == .pad
                            ? 75 : 30
                    ) {
                        ForEach(0..<3) { index in
                            HStack(alignment: .top, spacing: 16) {
                                // Icon
                                Image(trialSteps[index].icon)
                                    .resizable()
                                    .aspectRatio(contentMode: .fit)
                                    .frame(width: 48, height: 48)

                                // Text content
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(trialSteps[index].title)
                                        .font(.headline)
                                        .foregroundColor(.black)

                                    Text(trialSteps[index].description)
                                        .font(.body)
                                        .foregroundColor(.black)
                                        .fixedSize(
                                            horizontal: false, vertical: true)
                                }

                                Spacer()
                            }
                        }
                        // Fake Row to extend the arrow
                        HStack {
                            Spacer().frame(height: 25)
                        }
                    }
                }
                .padding(.horizontal, 24)

                Spacer()

                ActionButton(
                    text: "Continue",
                    color: Color(
                        UIColor(hexString: "#0077F7")!),
                    syncAction: onComplete)

            }
            .padding(.horizontal, 24)
        }
    }
}

#Preview {
    TrialStartScreen(onComplete: {})
}
