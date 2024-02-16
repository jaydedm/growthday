import Foundation
import SwiftUI

struct ApplyTypography: ViewModifier {
    let textVariant: textVariant
    let defaultTextStyle = TextStyle(size: 16, fontWeight: .regular, lineSpacing: 20)
    var textStyle: TextStyle {
        textVariantStyles[textVariant] ?? defaultTextStyle
    }
    
    func body(content: Content) -> some View {
        let InterFont = Font.custom("Inter-Regular", size: textStyle.size)
        
        return AnyView(
            content.font(InterFont)
                .textCase(textStyle.textCase)
                .fontWeight(textStyle.fontWeight)
                .lineSpacing(textStyle.lineSpacing)
        )
    }
}

extension View {
    func typography(_ textVariant: textVariant) -> some View {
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

// Design System Typography Reference: https://www.figma.com/file/nzYXr5nyR7wJbcq3QWIGHy/00---Web-%7C-Foundation?type=design&node-id=86%3A82&mode=design&t=Dph2q4onwfE9MH49-1
let textVariantStyles: [textVariant: TextStyle] = [
    .body: TextStyle(size: 16, fontWeight: .regular, lineSpacing: 20),
    .bodySmall: TextStyle(size: 14, fontWeight: .regular, lineSpacing: 18),
    .button: TextStyle(size: 16, fontWeight: .medium, lineSpacing: 20),
    .buttonSmall: TextStyle(size: 14, fontWeight: .medium, lineSpacing: 18),
    .caption: TextStyle(size: 12, fontWeight: .regular, lineSpacing: 16),
    .captionSemibold: TextStyle(size: 12, fontWeight: .semibold, lineSpacing: 16),
    .overline: TextStyle(size: 10, fontWeight: .medium, lineSpacing: 12, textCase: .uppercase),
    .subHeading1: TextStyle(size: 16, fontWeight: .semibold, lineSpacing: 30),
    .subHeading2: TextStyle(size: 14, fontWeight: .semibold, lineSpacing: 25),
    .heading1: TextStyle(size: 32, fontWeight: .heavy, lineSpacing: 40),
    .heading2: TextStyle(size: 24, fontWeight: .bold, lineSpacing: 32),
    .heading3: TextStyle(size: 20, fontWeight: .bold, lineSpacing: 26),
    .heading4: TextStyle(size: 18, fontWeight: .bold, lineSpacing: 26),
    .heading5: TextStyle(size: 16, fontWeight: .heavy, lineSpacing: 24),
    .heading6: TextStyle(size: 14, fontWeight: .heavy, lineSpacing: 20),
]

struct TextStyle {
    var size: CGFloat
    var fontWeight: Font.Weight
    var lineSpacing: CGFloat
    var textCase: Text.Case?
}
