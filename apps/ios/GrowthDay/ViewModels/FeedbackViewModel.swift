import SwiftUI
import PhotosUI

@Observable
class FeedbackViewModel {
    var primaryCategory: String = ""
    var secondaryCategory: String = ""
    var title: String = ""
    var description: String = ""
    var image: UIImage? = nil
    var isSubmitting: Bool = false
    var selectedImageItems: [PhotosPickerItem] = []
    var isLoading: Bool = false
    var growthCoin: GrowthCoinTransaction?
    var name: String? = nil
    var email: String? = nil
    var type: String = ""

    let feedbackFeatureCategories = [
         "Home", "Journal", "Life Scores", "Checklists", "Challenges", "Learn",
         "Community", "Profile",  "Notes",  "Notifications", "Other issue"
    ]

    func submitFeedback(onSuccess: @escaping () -> Void) {
        guard !primaryCategory.isEmpty,!title.isEmpty, !description.isEmpty else {
            return
        }
        isSubmitting = true

        Task {
            await UserBackService
                .submitFeedback(
                    subject: title,
                    description: description,
                    primaryCategory: primaryCategory,
                    secondaryCategory: secondaryCategory,
                    type: type,
                    name: name,
                    email: email,
                    image: image
                ) { result in
                DispatchQueue.main.async {
                    self.isSubmitting = false
                    switch result {
                    case .success:
                        onSuccess()
                        self.reset()
                    case .failure(let error):
                        print("Error: \(error)")
                    }
                }
            }
        }
    }

    func rewardCoin(sourceEvent: GrowthCoinTransactionSourceEvent) async {
        if let coinTransaction = await GrowthCoinModel.createTransaction(
            coinsAdded: 1,
            source: .feedback,
            sourceEvent: sourceEvent,
            validator: .oncePerDay
        ) {
            self.growthCoin = coinTransaction
        }
    }

    func reset() {
        primaryCategory = ""
        secondaryCategory = ""
        title = ""
        description = ""
        image = nil
        selectedImageItems = []
        isSubmitting = false
    }
}
