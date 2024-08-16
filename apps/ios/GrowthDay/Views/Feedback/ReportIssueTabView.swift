import SwiftUI
import PopupView

struct ReportIssueTabView: View {
    @State private var viewModel = FeedbackViewModel()


    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {

                FeedbackCategoryPicker(title: "Location of issue", selection: $viewModel.primaryCategory, categories: viewModel.feedbackFeatureCategories)

                TextField("Give your issue a title", text: $viewModel.title)
                    .fieldStyle(.primary, bottomPadding: 0)


                FeedbackDescriptionEditor(text: $viewModel.description, placeholder: "Describe your issue")

                FeedbackImage(image: $viewModel.image, isLoading: $viewModel.isLoading, selectedImageItems: $viewModel.selectedImageItems)

                FeedbackSubmitButton(isSubmitting: viewModel.isSubmitting, isDisabled: viewModel.title.isEmpty || viewModel.description.isEmpty) {
                    viewModel.submitFeedback {
                        dismissKeyboard()
                        Task{
                            await viewModel.rewardCoin(sourceEvent: .issueReported)
                        }
                    }
                }
            }
            .padding()
            .onTapGesture {
                dismissKeyboard()
            }
        }
        .popup(isPresented:  Binding(
            get: { viewModel.growthCoin != nil },
            set: { _ in viewModel.growthCoin = nil }
        )) {
            GrowthCoinSnackbar(title: "Feedback Submitted", coinCount: viewModel.growthCoin?.coinsAdded ?? 1)
        } customize: {
            $0.autohideIn(5)
                .type(.floater(verticalPadding: 0, useSafeAreaInset: true))
                .position(.bottom)
        }
    }
}

struct ReportIssueTabView_Previews: PreviewProvider {
    static var previews: some View {
        ReportIssueTabView()
    }
}
