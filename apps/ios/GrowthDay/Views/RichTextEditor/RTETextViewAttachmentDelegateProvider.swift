import Foundation
import Aztec
import UIKit

class TextViewAttachmentDelegateProvider: NSObject, TextViewAttachmentDelegate {

    let baseController: UIViewController
    let attachmentTextAttributes: [NSAttributedString.Key: Any]

    init(baseController: UIViewController, attachmentTextAttributes: [NSAttributedString.Key: Any]) {
        self.baseController = baseController
        self.attachmentTextAttributes = attachmentTextAttributes
    }

    func textView(_ textView: TextView, attachment: NSTextAttachment, imageAt url: URL, onSuccess success: @escaping (UIImage) -> Void, onFailure failure: @escaping () -> Void) {
    }

    func textView(_ textView: TextView, placeholderFor attachment: NSTextAttachment) -> UIImage {
        return UIImage(systemName: "photo") ?? UIImage()
    }

    func textView(_ textView: TextView, urlFor imageAttachment: ImageAttachment) -> URL? {
        return nil
    }

    func textView(_ textView: TextView, deletedAttachment attachment: MediaAttachment) {
    }

    func textView(_ textView: TextView, selected attachment: NSTextAttachment, atPosition position: CGPoint) {
    }

    func textView(_ textView: TextView, deselected attachment: NSTextAttachment, atPosition position: CGPoint) {
    }
}
