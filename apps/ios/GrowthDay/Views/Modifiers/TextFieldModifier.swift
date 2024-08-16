import Foundation
import SwiftUI

struct ApplyTextFieldModifier: ViewModifier {
    var bottomPadding: CGFloat?
    
    func body(content: Content) -> some View {
        return AnyView(
            content.typography(.body)
                .frame(minHeight: 26)
                .foregroundStyle(.textSecondary)
                .padding(16)
                .background(.neutral50)
                .overlay(
                    RoundedRectangle(cornerRadius: 6)
                        .stroke(.neutral300, lineWidth: 1)
                )
                .padding(.bottom, bottomPadding ?? 16) 
        )
    }
}

extension TextField {
    func fieldStyle(_ textFieldVariant: textFieldVariant, bottomPadding: CGFloat? = nil) -> some View {
        return self.modifier(ApplyTextFieldModifier(bottomPadding: bottomPadding))
    }
}

extension SecureField {
    func fieldStyle(_ textFieldVariant: textFieldVariant, bottomPadding: CGFloat? = nil) -> some View {
        return self.modifier(ApplyTextFieldModifier(bottomPadding: bottomPadding))
    }
}

enum textFieldVariant {
    case primary
}
