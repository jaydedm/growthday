import Foundation
import SwiftUI

struct ApplyTypography: ViewModifier {
    let textVariant: textVariant
    let defaultTextStyle = TextStyle(size: 16, fontFamily: "Inter-Regular", fontWeight: .regular, lineSpacing: 20)
    var textStyle: TextStyle {
        textVariantStyles[textVariant] ?? defaultTextStyle
    }
    
    func body(content: Content) -> some View {
        let InterFont = Font.custom(textStyle.fontFamily, size: textStyle.size)
        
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
    .body: TextStyle(size: 16, fontFamily: "Inter-Regular", fontWeight: .regular, lineSpacing: 4),
    .bodySmall: TextStyle(size: 14, fontFamily: "Inter-Regular", fontWeight: .regular, lineSpacing: 4),
    .button: TextStyle(size: 16, fontFamily: "Inter-Medium", fontWeight: .medium, lineSpacing: 4),
    .buttonSmall: TextStyle(size: 14, fontFamily: "Inter-Medium", fontWeight: .medium, lineSpacing: 4),
    .caption: TextStyle(size: 12, fontFamily: "Inter-Regular", fontWeight: .regular, lineSpacing: 4),
    .captionSemibold: TextStyle(size: 12, fontFamily: "Inter-SemiBold", fontWeight: .semibold, lineSpacing: 4),
    .overline: TextStyle(size: 10, fontFamily: "Inter-Medium", fontWeight: .medium, lineSpacing: 2, textCase: .uppercase),
    .subHeading1: TextStyle(size: 16, fontFamily: "Inter-SemiBold", fontWeight: .semibold, lineSpacing: 4),
    .subHeading2: TextStyle(size: 14, fontFamily: "Inter-SemiBold", fontWeight: .semibold, lineSpacing: 4),
    .heading1: TextStyle(size: 32, fontFamily: "Inter-ExtraBold", fontWeight: .heavy, lineSpacing: 8),
    .heading2: TextStyle(size: 24, fontFamily: "Inter-SemiBold", fontWeight: .semibold, lineSpacing: 8),
    .heading3: TextStyle(size: 20, fontFamily: "Inter-SemiBold", fontWeight: .semibold, lineSpacing: 6),
    .heading4: TextStyle(size: 18, fontFamily: "Inter-Bold", fontWeight: .bold, lineSpacing: 6),
    .heading5: TextStyle(size: 16, fontFamily: "Inter-ExtraBold", fontWeight: .heavy, lineSpacing: 6),
    .heading6: TextStyle(size: 14, fontFamily: "Inter-ExtraBold", fontWeight: .heavy, lineSpacing: 4),
]

struct TextStyle {
    var size: CGFloat
    var fontFamily: String
    var fontWeight: Font.Weight
    var lineSpacing: CGFloat
    var textCase: Text.Case?
}
