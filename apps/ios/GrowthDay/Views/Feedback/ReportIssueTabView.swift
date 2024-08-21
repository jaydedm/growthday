import SwiftUI
import PopupView

struct ReportIssueTabView: View {
    @State private var viewModel = FeedbackViewModel()
    @Environment(GrowthCoinSnackbar.self) private var growthCoinSnackBar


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
        .onChange(of: viewModel.growthCoin?.coinsAdded) {
            growthCoinSnackBar.title = "Feedback Submitted"
            growthCoinSnackBar.transaction = viewModel.growthCoin
        }
    }
}

struct ReportIssueTabView_Previews: PreviewProvider {
    static var previews: some View {
        ReportIssueTabView()
    }
}
