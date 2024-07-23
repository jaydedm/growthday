import UIKit
import Aztec

extension RichTextEditorController: UITextViewDelegate {
    func textViewDidChange(_ textView: UITextView) {
        updateFormatBar()
        let updatedContent = editorView.getHTML()
        let size = textView.sizeThatFits(CGSize(width: textView.frame.width, height: .infinity))

        delegate?.editorContentDidChange(updatedContent, size.height)
        delegate?.editorContentHeightDidChange(size.height)

    }

    func textViewShouldBeginEditing(_ textView: UITextView) -> Bool {
        textView.inputAccessoryView = formatBar
        isFocused?.wrappedValue = true
        return true
    }

    func textViewDidEndEditing(_ textView: UITextView) {
        isFocused?.wrappedValue = false
    }

    func scrollViewDidScroll(_ scrollView: UIScrollView) {
    }

    func textView(_ textView: UITextView, shouldChangeTextIn range: NSRange, replacementText text: String) -> Bool {
        return true
    }
}

extension RichTextEditorController: Aztec.TextViewFormattingDelegate {
    func textViewCommandToggledAStyle() {
        updateFormatBar()
    }

    func updateFormatBar() {
        guard let toolbar = richTextView.inputAccessoryView as? Aztec.FormatBar else {
            return
        }

        let identifiers: Set<FormattingIdentifier>
        if richTextView.selectedRange.length > 0 {
            identifiers = richTextView.formattingIdentifiersSpanningRange(richTextView.selectedRange)
        } else {
            identifiers = richTextView.formattingIdentifiersForTypingAttributes()
        }

        toolbar.selectItemsMatchingIdentifiers(identifiers.map({ $0.rawValue }))
    }
}
