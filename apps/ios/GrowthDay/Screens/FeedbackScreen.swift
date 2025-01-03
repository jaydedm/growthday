import Foundation
import SwiftUI

struct FeedbackScreen: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack {
            FeedbackTabs()
        }
        .toolbar {
            Toolbars.basic("Feedback", dismiss: dismiss)
        }
        .track("Feedback")
    }
}

struct FeedbackScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            FeedbackScreen()
        }
    }
}
