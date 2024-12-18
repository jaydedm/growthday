import UIKit
import Aztec

extension RichTextEditorController {
    struct Constants {
        static let defaultContentFont = UIFont.systemFont(ofSize: 14)
        static let defaultHtmlFont = UIFont.systemFont(ofSize: 14)
        static let defaultMissingImage = UIImage(systemName: "photo")!.withTintColor(.label)
        static let formatBarIconSize = CGSize(width: 20.0, height: 20.0)
        static let headers: [Header.HeaderType] = [.none, .h1, .h2, .h3, .h4, .h5, .h6]
        static let lists: [TextList.Style] = [.unordered, .ordered]
        static let moreAttachmentText = "more"
        static var mediaMessageAttributes: [NSAttributedString.Key: Any] = [:]
        static var characterLimit = 350000
    }
}

extension Header.HeaderType {
    var formattingIdentifier: FormattingIdentifier {
        switch self {
        case .none: return .p
        case .h1: return .header1
        case .h2: return .header2
        case .h3: return .header3
        case .h4: return .header4
        case .h5: return .header5
        case .h6: return .header6
        }
    }
    
    var description: String {
        switch self {
        case .none: return NSLocalizedString("Default", comment: "Paragraph")
        case .h1: return "Heading 1"
        case .h2: return "Heading 2"
        case .h3: return "Heading 3"
        case .h4: return "Heading 4"
        case .h5: return "Heading 5"
        case .h6: return "Heading 6"
        }
    }
    
    var iconImage: UIImage? {
        formattingIdentifier.iconImage
    }
}

extension FormattingIdentifier {
    var iconImage: UIImage {
        switch self {
        case .bold: return UIImage(systemName: "bold")!
        case .italic: return UIImage(systemName: "italic")!
        case .underline: return UIImage(systemName: "underline")!
        case .unorderedlist: return UIImage(systemName: "list.bullet")!
        case .orderedlist: return UIImage(systemName: "list.number")!
        case .link: return UIImage(systemName: "link")!
        case .horizontalruler: return UIImage(systemName: "minus")!
        case .p, .header1, .header2, .header3, .header4, .header5, .header6:
            return UIImage(systemName: "textformat.size")!
        default: return UIImage(systemName: "info")!
        }
    }
    
    var accessibilityIdentifier: String {
        switch self {
        case .bold: return "formatToolbarToggleBold"
        case .italic: return "formatToolbarToggleItalic"
        case .underline: return "formatToolbarToggleUnderline"
        case .unorderedlist: return "formatToolbarToggleListUnordered"
        case .orderedlist: return "formatToolbarToggleListOrdered"
        case .link: return "formatToolbarInsertLink"
        case .horizontalruler: return "formatToolbarInsertHorizontalRuler"
        case .p: return "formatToolbarToggleParagraph"
        case .header1: return "formatToolbarToggleH1"
        case .header2: return "formatToolbarToggleH2"
        case .header3: return "formatToolbarToggleH3"
        case .header4: return "formatToolbarToggleH4"
        case .header5: return "formatToolbarToggleH5"
        case .header6: return "formatToolbarToggleH6"
        default: return ""
        }
    }
    
    var accessibilityLabel: String {
        switch self {
        case .bold: return NSLocalizedString("Bold", comment: "Button to toggle bold formatting.")
        case .italic: return NSLocalizedString("Italic", comment: "Button to toggle italic formatting.")
        case .underline: return NSLocalizedString("Underline", comment: "Button to toggle underline formatting.")
        case .unorderedlist: return NSLocalizedString("Unordered List", comment: "Button to toggle unordered list formatting.")
        case .orderedlist: return NSLocalizedString("Ordered List", comment: "Button to toggle ordered list formatting.")
        case .link: return NSLocalizedString("Insert Link", comment: "Button to insert or edit a hyperlink.")
        case .horizontalruler: return NSLocalizedString("Insert Horizontal Ruler", comment: "Button to insert a horizontal ruler.")
        case .p: return NSLocalizedString("Paragraph", comment: "Button to set paragraph formatting.")
        case .header1: return NSLocalizedString("Heading 1", comment: "Button to set heading 1 formatting.")
        case .header2: return NSLocalizedString("Heading 2", comment: "Button to set heading 2 formatting.")
        case .header3: return NSLocalizedString("Heading 3", comment: "Button to set heading 3 formatting.")
        case .header4: return NSLocalizedString("Heading 4", comment: "Button to set heading 4 formatting.")
        case .header5: return NSLocalizedString("Heading 5", comment: "Button to set heading 5 formatting.")
        case .header6: return NSLocalizedString("Heading 6", comment: "Button to set heading 6 formatting.")
        default: return ""
        }
    }
}
