import UIKit
import Aztec
final public class HTMLAttachmentRenderer {
    public init(font: UIFont) {
        self.textFont = font
    }
    var textFont: UIFont
}

extension HTMLAttachmentRenderer: TextViewAttachmentImageProvider {
    public func textView(_ textView: TextView, shouldRender attachment: NSTextAttachment) -> Bool {
        return attachment is HTMLAttachment
    }
    public func textView(_ textView: TextView, imageFor attachment: NSTextAttachment, with size: CGSize) -> UIImage? {
        return UIImage(systemName: "photo")
    }
    public func textView(_ textView: TextView, boundsFor attachment: NSTextAttachment, with lineFragment: CGRect) -> CGRect {
        return .zero
    }
}
