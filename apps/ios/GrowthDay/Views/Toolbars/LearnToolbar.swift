import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func learnToolbar(isShowingBrendonAI: Binding<Bool>, dismiss: DismissAction) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            HStack {
                Text("Learn")
                    .typography(.heading3)
                    .foregroundStyle(.textPrimary)
            }
        }
        
        ToolbarItem(placement: .navigationBarTrailing) {
            HStack {
                Button( action: { isShowingBrendonAI.wrappedValue = true }) {
                    SwiftUI.Image("BrendonAI")
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .frame(height: 24)
                }
                .locked([.mastery], for: .brendonAI)
                .foregroundColor(.textPrimary)
                .fullScreenCover(isPresented: isShowingBrendonAI) { BrendonAIWebView() }
            }
        }
    }
}

