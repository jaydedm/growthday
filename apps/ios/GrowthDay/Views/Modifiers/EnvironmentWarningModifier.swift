import SwiftUI
import DatadogRUM

struct EnvironmentWarningModifier: ViewModifier {
    func body(content: Content) -> some View {
        content
            .overlay(alignment: .top) {
                if AppEnvironment.load() == .dev {
                    Text("Development Environment")
                        .typography(.heading6)
                        .foregroundStyle(.textPrimary)
                        .padding()
                        .background {
                            RoundedRectangle(cornerRadius: 12)
                                .fill(.ultraThickMaterial)
                        }
                }
            }
    }
}

extension View {
    func environmentWarning() -> some View {
        modifier(EnvironmentWarningModifier())
    }
}
