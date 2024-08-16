import Foundation
import SwiftUI

extension Button {
    func buttonStyle(_ buttonVariant: ButtonVariant, isDisabled : Bool = false) -> some View {
        switch buttonVariant {
        case .primary:
            return AnyView(self.buttonStyle(PrimaryButtonStyle(isDisabled: isDisabled)))
        case .secondary:
            return AnyView(self.buttonStyle(SecondaryButtonStyle()))
        case .ghost:
            return AnyView(self.buttonStyle(GhostButtonStyle()))
        case .inline:
            return AnyView(self.buttonStyle(InlineButtonStyle(isDisabled: isDisabled)))
        case .primarySmall:
            return AnyView(self.buttonStyle(PrimarySmallButtonStyle(isDisabled: isDisabled)))
        }
        
    }
}


extension NavigationLink {
    func buttonStyle(_ buttonVariant: ButtonVariant, isDisabled : Bool = false) -> some View {
        switch buttonVariant {
        case .primary:
            return AnyView(self.buttonStyle(PrimaryButtonStyle(isDisabled: isDisabled)))
        case .secondary:
            return AnyView(self.buttonStyle(SecondaryButtonStyle()))
        case .ghost:
            return AnyView(self.buttonStyle(GhostButtonStyle()))
        case .inline:
            return AnyView(self.buttonStyle(InlineButtonStyle(isDisabled: isDisabled)))
        case .primarySmall:
            return AnyView(self.buttonStyle(PrimarySmallButtonStyle(isDisabled: isDisabled)))
        }
    }
}

struct PrimaryButtonStyle: ButtonStyle {
    var isDisabled: Bool

    func makeBody(configuration: Configuration) -> some View {
        configuration
            .label
            .typography(.buttonSmall)
            .foregroundStyle(Color.white)
            .frame(maxWidth: /*@START_MENU_TOKEN@*/.infinity/*@END_MENU_TOKEN@*/)
            .padding([.leading, .trailing], 24)
            .padding([.top, .bottom], 12)
            .background(isDisabled ? Color.gray.opacity(0.5) : Color.blue)
            .clipShape(RoundedRectangle(cornerRadius: 50))
            .scaleEffect(withAnimation {
                configuration.isPressed ? 0.98 : 1.0
            })
            .disabled(isDisabled)
    }
}

struct SecondaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration
           .label
           .typography(.body)
           .frame(maxWidth: /*@START_MENU_TOKEN@*/.infinity/*@END_MENU_TOKEN@*/)
           .padding([.leading, .trailing], 24)
           .padding([.top, .bottom], 16)
           .clipShape(RoundedRectangle(cornerRadius: 50))
           .foregroundStyle(.tint)
           .scaleEffect(withAnimation {
               configuration.isPressed ? 0.98 : 1.0
           })
           .background(
               RoundedRectangle(cornerRadius: 50)
                .stroke(.tint, lineWidth: 1)
           )
    }
}

struct GhostButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration
            .label
            .typography(.bodySmall)
            .frame(maxWidth: /*@START_MENU_TOKEN@*/.infinity/*@END_MENU_TOKEN@*/)
            .padding([.leading, .trailing], 24)
            .padding([.top, .bottom], 12)
            .clipShape(RoundedRectangle(cornerRadius: 50))
            .scaleEffect(withAnimation {
                configuration.isPressed ? 0.98 : 1.0
            })
            .foregroundStyle(Color.blue)
    }
}

struct InlineButtonStyle: ButtonStyle {
    var isDisabled: Bool
    func makeBody(configuration: Configuration) -> some View {
        configuration
            .label
            .typography(.bodySmall)
            .scaleEffect(withAnimation {
                configuration.isPressed ? 0.98 : 1.0
            })
            .foregroundStyle(isDisabled ? Color.gray.opacity(0.5) : Color.blue)
            .disabled(isDisabled)
    }
}

struct PrimarySmallButtonStyle: ButtonStyle {
    var isDisabled: Bool

    func makeBody(configuration: Configuration) -> some View {
        configuration
            .label
            .typography(.buttonSmall)
            .foregroundStyle(Color.white)
            .padding(.horizontal, 14)
            .padding(.vertical, 10)
            .background(isDisabled ? Color.gray.opacity(0.5) : Color.blue)
            .cornerRadius(25)
            .scaleEffect(withAnimation {
                configuration.isPressed ? 0.98 : 1.0
            })
            .disabled(isDisabled)
    }
}

enum ButtonVariant {
    case primary
    case secondary
    case ghost
    case inline
    case primarySmall
}
