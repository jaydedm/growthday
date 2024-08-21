import SwiftUI

struct FeedbackView: View {
    @AppStorage("isShakeToFeedbackEnabled") private var isShakeToFeedbackEnabled: Bool = false

    var body: some View {
        Section {
            VStack(alignment: .leading) {
                Text("Additional Info")
                    .typography(.heading4)
                    .padding(.bottom, 20)
                
                HStack {
                    VStack(alignment: .leading) {
                        Text("Feedback")
                            .typography(.caption)
                            .foregroundColor(.textSecondary)
                            .padding(.bottom, 1)
                        Text("Shake to Leave Feedback")
                            .typography(.body)
                            .foregroundStyle(.textPrimary)
                    }
                    
                    Spacer()

                    Toggle(isOn: $isShakeToFeedbackEnabled) {
                    }.labelsHidden()
                }
            }
        }
    }
}

struct FeedbackView_Previews: PreviewProvider {
    static var previews: some View {
        FeedbackView()
    }
}
