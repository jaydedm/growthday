import SwiftUI
import PopupView

struct FeedbackTabView: View {
    @State private var viewModel = FeedbackViewModel()

    private let feedbackCategories = ["Feature suggestion", "Inappropriate Content"]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                FeedbackCategoryPicker(title: "Type", selection: $viewModel.primaryCategory, categories: feedbackCategories)

                if viewModel.primaryCategory != "Inappropriate Content" {
                    FeedbackCategoryPicker(title: "Feature Request for", selection: $viewModel.secondaryCategory, categories: viewModel.feedbackFeatureCategories)
                        .padding(.bottom, 8)
                }

                TextField(viewModel.primaryCategory == "Inappropriate Content" ? "Give your issue a title" : "Give your feedback a title.", text: $viewModel.title)
                    .fieldStyle(.primary, bottomPadding: 0)

                FeedbackDescriptionEditor(text: $viewModel.description, placeholder: "How can we help you?")

                FeedbackImage(image: $viewModel.image, isLoading: $viewModel.isLoading, selectedImageItems: $viewModel.selectedImageItems)

                FeedbackSubmitButton(isSubmitting: viewModel.isSubmitting, isDisabled: viewModel.title.isEmpty || viewModel.description.isEmpty) {
                    viewModel.submitFeedback {
                        dismissKeyboard()
                        Task{
                            await viewModel.rewardCoin(sourceEvent: .feedbackReported)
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

struct FeedbackTabView_Previews: PreviewProvider {
    static var previews: some View {
        FeedbackTabView()
    }
}
