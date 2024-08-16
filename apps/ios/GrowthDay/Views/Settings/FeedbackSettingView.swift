import SwiftUI

struct FeedbackSettingView: View {
    @AppStorage("isShakeToFeedbackEnabled") private var isShakeToFeedbackEnabled: Bool = false

    var body: some View {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    VStack(alignment: .leading){
                        Text("Feedback")
                            .typography(.caption)
                            .foregroundColor(.textSecondary)
                        Text("Shake for Feedback")
                            .typography(.button)
                    }
                    Spacer()

                    Toggle(isOn: $isShakeToFeedbackEnabled) {
                    }.labelsHidden()
                }

                Text("Shake to leave feedback about your GrowthDay experience")
                    .typography(.body)
                    .foregroundColor(.textSecondary)
            }
    }
}

struct FeedbackSettingView_Previews: PreviewProvider {
    static var previews: some View {
        FeedbackSettingView()
    }
}
