import UIKit

extension RichTextEditorController {

    @objc func toggleLink() {
        var linkRange = richTextView.selectedRange
        var linkURL: URL? = richTextView.linkURL(forRange: linkRange)
        let target = richTextView.linkTarget(forRange: linkRange)
        let linkTitle = richTextView.attributedText.attributedSubstring(from: linkRange).string
        let allowTextEdit = !richTextView.attributedText.containsAttachments(in: linkRange)
        
        if let expandedRange = richTextView.linkFullRange(forRange: linkRange) {
            linkRange = expandedRange
            linkURL = richTextView.linkURL(forRange: expandedRange)
        }
        
        showLinkDialog(forURL: linkURL, text: linkTitle, target: target, range: linkRange, allowTextEdit: allowTextEdit)
    }

    func showLinkDialog(forURL url: URL?, text: String?, target: String?, range: NSRange, allowTextEdit: Bool = true) {
        let isInsertingNewLink = (url == nil)
        let urlToUse = url

        let insertButtonTitle = isInsertingNewLink ? NSLocalizedString("Insert Link", comment:"Label action for inserting a link on the editor") : NSLocalizedString("Update Link", comment:"Label action for updating a link on the editor")
        let removeButtonTitle = NSLocalizedString("Remove Link", comment:"Label action for removing a link from the editor")
        let cancelButtonTitle = NSLocalizedString("Cancel", comment:"Cancel button")
        
        let alertController = UIAlertController(title: insertButtonTitle, message: nil, preferredStyle: .alert)
        alertController.view.accessibilityIdentifier = "linkModal"
        
        configureAlertController(alertController, urlToUse: urlToUse, text: text, allowTextEdit: allowTextEdit)
        
        let insertAction = UIAlertAction(title: insertButtonTitle, style: .default) { [weak self] _ in
            self?.handleInsertAction(alertController: alertController, range: range, target: target, allowTextEdit: allowTextEdit)
        }
        insertAction.accessibilityLabel = "insertLinkButton"
        
        let removeAction = UIAlertAction(title: removeButtonTitle, style: .destructive) { [weak self] _ in
            self?.richTextView.becomeFirstResponder()
            self?.richTextView.removeLink(inRange: range)
        }
        
        let cancelAction = UIAlertAction(title: cancelButtonTitle, style: .cancel) { [weak self] _ in
            self?.richTextView.becomeFirstResponder()
        }
        
        alertController.addAction(insertAction)
        if !isInsertingNewLink { alertController.addAction(removeAction) }
        alertController.addAction(cancelAction)
        
        insertAction.isEnabled = !(alertController.textFields?.first?.text?.isEmpty ?? true)
        
        present(alertController, animated: true, completion: nil)
    }

    private func configureAlertController(_ alertController: UIAlertController, urlToUse: URL?, text: String?, allowTextEdit: Bool) {
        alertController.addTextField { [weak self] textField in
            textField.clearButtonMode = .always
            textField.placeholder = NSLocalizedString("URL", comment: "URL text field placeholder")
            textField.keyboardType = .URL
            textField.textContentType = .URL
            textField.text = urlToUse?.absoluteString
            textField.addTarget(self, action: #selector(self?.alertTextFieldDidChange), for: .editingChanged)
            textField.accessibilityIdentifier = "linkModalURL"
        }

        if allowTextEdit {
            alertController.addTextField { textField in
                textField.clearButtonMode = .always
                textField.placeholder = NSLocalizedString("Link Text", comment: "Link text field placeholder")
                textField.isSecureTextEntry = false
                textField.autocapitalizationType = .sentences
                textField.autocorrectionType = .default
                textField.spellCheckingType = .default
                textField.text = text
                textField.accessibilityIdentifier = "linkModalText"
            }
        }
    }

    private func handleInsertAction(alertController: UIAlertController, range: NSRange, target: String?, allowTextEdit: Bool) {
        guard let textFields = alertController.textFields else { return }
        let linkURLField = textFields[0]
        let linkTextField = allowTextEdit ? textFields[1] : linkURLField
        let linkURLString = linkURLField.text
        var linkTitle = linkTextField.text
        
        if linkTitle?.isEmpty ?? true { linkTitle = linkURLString }
        
        guard let urlString = linkURLString, let url = URL(string: urlString) else { return }
        
        if allowTextEdit, let title = linkTitle {
            richTextView.setLink(url, title: title, target: target, inRange: range)
        } else {
            richTextView.setLink(url, target: target, inRange: range)
        }
        
        richTextView.becomeFirstResponder()
    }
    
    @objc func alertTextFieldDidChange(_ textField: UITextField) {
        guard let alertController = presentedViewController as? UIAlertController,
              let urlFieldText = alertController.textFields?.first?.text,
              let insertAction = alertController.actions.first else { return }
        
        insertAction.isEnabled = !urlFieldText.isEmpty
    }
}
