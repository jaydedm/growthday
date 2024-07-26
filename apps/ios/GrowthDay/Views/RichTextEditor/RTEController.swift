import SwiftUI
import WordPressEditor
import UIKit
import Aztec

class RichTextEditorController: UIViewController {
    weak var delegate: RichTextEditorControllerDelegate?
    var initialContent: String = ""
    var isFocused: Binding<Bool>?

    fileprivate(set) lazy var formatBar: Aztec.FormatBar = self.createToolbar()

    var richTextView: TextView {
        return editorView.richTextView
    }

    fileprivate(set) lazy var editorView: Aztec.EditorView = {
        let defaultHTMLFont = UIFontMetrics.default.scaledFont(for: Constants.defaultContentFont)
        let editorView = Aztec.EditorView(
            defaultFont: Constants.defaultContentFont,
            defaultHTMLFont: defaultHTMLFont,
            defaultParagraphStyle: .default,
            defaultMissingImage: Constants.defaultMissingImage
        )
        editorView.clipsToBounds = true
        setupRichTextView(editorView.richTextView)
        return editorView
    }()

    lazy var optionsTablePresenter = OptionsTablePresenter(presentingViewController: self, presentingTextView: richTextView)

    override func viewDidLoad() {
        super.viewDidLoad()
        setupEditorView()
        registerAttachmentImageProviders()
        editorView.setHTML(initialContent)
        richTextView.delegate = self
        richTextView.showsVerticalScrollIndicator = false
        updateContentHeight()
        if (isFocused?.wrappedValue == true) {
            let endPosition = richTextView.endOfDocument
            richTextView.selectedTextRange = richTextView.textRange(from: endPosition, to: endPosition)
        }
        // Add observer for paste event
        NotificationCenter.default.addObserver(self, selector: #selector(handlePasteNotification), name: UIPasteboard.changedNotification, object: nil)
    }

    deinit {
        NotificationCenter.default.removeObserver(self, name: UIPasteboard.changedNotification, object: nil)
    }

    private func setupEditorView() {
        view.addSubview(editorView)
        editorView.translatesAutoresizingMaskIntoConstraints = false
//        editorView.pasteConfiguration = UIPasteConfiguration
//        pasteWithoutFormatting
        
        
        NSLayoutConstraint.activate([
            editorView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            editorView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            editorView.topAnchor.constraint(equalTo: view.topAnchor),
            editorView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
    }

    private func setupRichTextView(_ textView: TextView) {
        configureDefaultProperties(for: textView)
        textView.delegate = self
        textView.formattingDelegate = self
        textView.accessibilityIdentifier = "richContentView"
        textView.textAttachmentDelegate = self.textViewAttachmentDelegate
        textView.smartDashesType = .no
        textView.smartQuotesType = .no
    }

    fileprivate(set) lazy var textViewAttachmentDelegate: TextViewAttachmentDelegate = {
        TextViewAttachmentDelegateProvider(baseController: self, attachmentTextAttributes: Constants.mediaMessageAttributes)
    }()

    private func registerAttachmentImageProviders() {
        let providers: [TextViewAttachmentImageProvider] = [
            HTMLAttachmentRenderer(font: Constants.defaultHtmlFont)
        ]
        providers.forEach { richTextView.registerAttachmentImageProvider($0) }
    }

    private func configureDefaultProperties(for textView: TextView) {
        textView.accessibilityLabel = NSLocalizedString("Rich Content", comment: "Editor")
        textView.font = Constants.defaultContentFont
        textView.keyboardDismissMode = .interactive
        textView.textColor = .label
        textView.defaultTextColor = .label
        textView.linkTextAttributes = [.foregroundColor: UIColor.link, .underlineStyle: NSUnderlineStyle.single.rawValue]
    }

    func updateContentHeight() {
        let size = richTextView.sizeThatFits(CGSize(width: richTextView.frame.width, height: .infinity))
        delegate?.editorContentHeightDidChange(size.height)
    }

    // New method to handle paste event
    @objc func handlePasteNotification() {
        let updatedContent = editorView.getHTML()
        let size = richTextView.sizeThatFits(CGSize(width: richTextView.frame.width, height: .infinity))

        delegate?.editorContentDidChange(updatedContent, size.height)
        delegate?.editorContentHeightDidChange(size.height)
    }
}

protocol RichTextEditorControllerDelegate: AnyObject {
    func editorContentDidChange(_ content: String, _ contentHeight: Double)
    func editorContentHeightDidChange(_ contentHeight: Double)
}

