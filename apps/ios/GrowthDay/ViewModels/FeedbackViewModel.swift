import SwiftUI
import PhotosUI

@Observable
class FeedbackViewModel {
    var primaryCategory: String = ""
    var secondaryCategory: String = ""
    var title: String = ""
    var description: String = ""
    var image: UIImage?
    var isSubmitting: Bool = false
    var selectedImageItems: [PhotosPickerItem] = []
    var isLoading: Bool = false
    var name: String?
    var email: String?
    var type: String = ""

    let feedbackFeatureCategories = [
         "Home", "Journal", "Life Scores", "Checklists", "Challenges", "Learn",
         "Community", "Profile", "Notes", "Notifications", "Other issue"
    ]

    func submitFeedback(onSuccess: @escaping () -> Void) {
        guard !primaryCategory.isEmpty, !title.isEmpty, !description.isEmpty else {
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
