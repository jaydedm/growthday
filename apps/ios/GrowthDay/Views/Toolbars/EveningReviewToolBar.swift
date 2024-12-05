import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func eveningReviewToolbar(_ title: String? = nil, dismiss: DismissAction, openUrl: OpenURLAction) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            HStack {
                Image(systemName: "chevron.left")
                    .resizable()
                    .tint(.textPrimary)
                    .frame(width: 8, height: 16)
                    .navigationBarBackButtonHidden()
                    .padding(.trailing, 8)
                    .onTapGesture { dismiss() }
                
                Text("Evening Review")
                    .typography(.heading3)
                    .foregroundStyle(.textPrimary)                
            }
        }

        ToolbarItem(placement: .topBarTrailing) {
            Button("View All Entries") {
                openUrl(URL(string: "growthday://journal")!)

                DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
                    dismiss()
                }
            }
            .buttonStyle(.inline)
        }
    }
}
