import Foundation
import SwiftUI

struct ApplyTypography: ViewModifier {
    let textVariant: textVariant
    let defaultTextConfiguration = TextConfiguration(size: 16, fontWeight: .regular, lineSpacing: 20)
    var textConfiguration: TextConfiguration {
        textVariantConfigurations[textVariant] ?? defaultTextConfiguration
    }
    
    func body(content: Content) -> some View {
        let InterFont = Font.custom("Inter-Regular", size: textConfiguration.size)
        
        return AnyView(
            content.font(InterFont)
                .textCase(textConfiguration.textCase)
                .fontWeight(textConfiguration.fontWeight)
                .lineSpacing(textConfiguration.lineSpacing)
        )
    }
}

extension View {
    func typography(textVariant: textVariant) -> some View {
        return self.modifier(ApplyTypography(textVariant: textVariant))
    }
}

enum textVariant {
    case body
    case bodySmall
    case button
    case buttonSmall
    case caption
    case captionSemibold
    case overline
    case subHeading1
    case subHeading2
    case heading1
    case heading2
    case heading3
    case heading4
    case heading5
    case heading6
}

struct TextConfiguration {
    var size: CGFloat
    var fontWeight: Font.Weight
    var lineSpacing: CGFloat
    var textCase: Text.Case?
}

// Design System Typography Reference: https://www.figma.com/file/nzYXr5nyR7wJbcq3QWIGHy/00---Web-%7C-Foundation?type=design&node-id=86%3A82&mode=design&t=Dph2q4onwfE9MH49-1
let textVariantConfigurations: [textVariant: TextConfiguration] = [
    .body: TextConfiguration(size: 16, fontWeight: .regular, lineSpacing: 20),
    .bodySmall: TextConfiguration(size: 14, fontWeight: .regular, lineSpacing: 18),
    .button: TextConfiguration(size: 16, fontWeight: .medium, lineSpacing: 20),
    .buttonSmall: TextConfiguration(size: 14, fontWeight: .medium, lineSpacing: 18),
    .caption: TextConfiguration(size: 12, fontWeight: .regular, lineSpacing: 16),
    .captionSemibold: TextConfiguration(size: 12, fontWeight: .semibold, lineSpacing: 16),
    .overline: TextConfiguration(size: 10, fontWeight: .medium, lineSpacing: 12, textCase: .uppercase),
    .subHeading1: TextConfiguration(size: 16, fontWeight: .semibold, lineSpacing: 30),
    .subHeading2: TextConfiguration(size: 14, fontWeight: .semibold, lineSpacing: 25),
    .heading1: TextConfiguration(size: 32, fontWeight: .heavy, lineSpacing: 40),
    .heading2: TextConfiguration(size: 24, fontWeight: .bold, lineSpacing: 32),
    .heading3: TextConfiguration(size: 20, fontWeight: .bold, lineSpacing: 26),
    .heading4: TextConfiguration(size: 18, fontWeight: .bold, lineSpacing: 26),
    .heading5: TextConfiguration(size: 16, fontWeight: .heavy, lineSpacing: 24),
    .heading6: TextConfiguration(size: 14, fontWeight: .heavy, lineSpacing: 20),
]
