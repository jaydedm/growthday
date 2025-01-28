import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func lifeScoresAssessmentToolbar(dismiss: DismissAction) -> some ToolbarContent {
        ToolbarItem(placement: .topBarTrailing) {
            Button(action: { dismiss() }) {
                Image(systemName: "xmark")
                    .resizable()
                    .fontWeight(.light)
                    .frame(width: 16, height: 16)
            }
            .tint(.iconPrimary)
        }
    }
}
