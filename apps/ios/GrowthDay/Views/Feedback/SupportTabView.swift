import SwiftUI
import PopupView

struct SupportTabView: View {
    @State private var viewModel = FeedbackViewModel()
    @State private var isSuccessToastPresented = false
    @Environment(GrowthCoinSnackbar.self) private var growthCoinSnackBar
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    private let supportCategories = ["General question", "Membership/billing question"]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {

                FeedbackCategoryPicker(title: "Select Topic", selection: $viewModel.primaryCategory, categories: supportCategories)

                TextField("Subject", text: $viewModel.title)
                    .fieldStyle(.primary, bottomPadding: 0)

                FeedbackDescriptionEditor(text: $viewModel.description, placeholder: "How can we help you?")

                emailSupportLink

                FeedbackSubmitButton(isSubmitting: viewModel.isSubmitting, isDisabled: viewModel.title.isEmpty || viewModel.description.isEmpty) {
                    viewModel.submitFeedback {
                        dismissKeyboard()
                        isSuccessToastPresented = true
                    }
                }
            }
            .padding()
            .onTapGesture {
                dismissKeyboard()
            }
        }
        .onChange(of: viewModel.growthCoin?.coinsAdded) {
            growthCoinSnackBar.title = "Feedback Submitted"
            growthCoinSnackBar.transaction = viewModel.growthCoin
        }
        .onAppear {
            viewModel.email = authSession.user?.email
            viewModel.name = userProfileViewModel.userProfile?.displayName
            viewModel.type = "Support"
        }
    }

    // MARK: - View Builders

    private var emailSupportLink: some View {
        HStack {
            Text("Or email us at:")
                .typography(.body)
            Button(action: {
                if let url = URL(string: "mailto:support@growthday.com") {
                    UIApplication.shared.open(url)
                }
            }) {
                Text("support@growthday.com")
                    .typography(.body)
                    .foregroundColor(.blue)
            }
            .buttonStyle(.inline)
        }
    }
}

struct SupportTabView_Previews: PreviewProvider {
    static var previews: some View {
        SupportTabView()
    }
}
