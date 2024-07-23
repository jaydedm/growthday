import UIKit
import WordPressEditor
import Aztec

extension RichTextEditorController {
    
    func createToolbar() -> Aztec.FormatBar {
        let toolbar = Aztec.FormatBar()
        
        toolbar.setupAppearance()
        toolbar.overflowToolbar(expand: true)
        toolbar.formatter = self
        toolbar.barItemHandler = { [weak self] item in
            item.identifier == "dismissKeyboard" ? self?.dismissKeyboard() : self?.handleAction(for: item)
        }
        
        toolbar.trailingItem = toolbar.makeDismissButton(target: self, action: #selector(dismissKeyboard))
        toolbar.setDefaultItems(scrollableItemsForToolbar, overflowItems: overflowItemsForToolbar)
        
        return toolbar
    }
    
    var scrollableItemsForToolbar: [FormatBarItem] {
        let headerButton = makeToolbarButton(identifier: .p)
        headerButton.alternativeIcons = Constants.headers.dropFirst().reduce(into: [String: UIImage]()) { $0[$1.formattingIdentifier.rawValue] = $1.iconImage }
        
        return [
            headerButton,
            makeToolbarButton(identifier: .bold),
            makeToolbarButton(identifier: .italic),
            makeToolbarButton(identifier: .underline),
            makeToolbarButton(identifier: .link),
            makeToolbarButton(identifier: .orderedlist),
            makeToolbarButton(identifier: .unorderedlist),
            makeToolbarButton(identifier: .horizontalruler)
        ]
    }
    
    var overflowItemsForToolbar: [FormatBarItem] { [] }
    
    func makeToolbarButton(identifier: FormattingIdentifier) -> FormatBarItem {
        FormatBarItem(image: identifier.iconImage, identifier: identifier.rawValue).applyAccessibility(identifier: identifier)
    }
    
    func handleAction(for barItem: FormatBarItem) {
        guard let identifier = barItem.identifier, let formattingIdentifier = FormattingIdentifier(rawValue: identifier) else { return }
        
        switch formattingIdentifier {
        case .bold: toggleBold()
        case .italic: toggleItalic()
        case .underline: toggleUnderline()
        case .unorderedlist: toggleUnorderedList()
        case .orderedlist: toggleOrderedList()
        case .link: toggleLink()
        case .horizontalruler: insertHorizontalRuler()
        case .p, .header1, .header2, .header3, .header4, .header5, .header6: toggleHeader(fromItem: barItem)
        default: break
        }
    }
    
    func toggleHeader(fromItem item: FormatBarItem) {
        guard !optionsTablePresenter.isOnScreen() else {
            optionsTablePresenter.dismiss()
            return
        }
        
        let options = Constants.headers.map {
            OptionsTableViewOption(image: $0.iconImage, title: NSAttributedString(string: $0.description, attributes: [.font: UIFont.systemFont(ofSize: CGFloat($0.fontSize))]))
        }
        
        let selectedIndex = Constants.headers.firstIndex(of: headerLevelForSelectedText())
        let optionsVC = OptionsTableViewController(options: options).applyDeselectedTintColor(.gray)
        
        optionsTablePresenter.present(optionsVC, fromBarItem: item, selectedRowIndex: selectedIndex) { [weak self] selected in
            guard let range = self?.richTextView.selectedRange else { return }
            self?.richTextView.toggleHeader(Constants.headers[selected], range: range)
            self?.optionsTablePresenter.dismiss()
        }
    }
    
    @objc func toggleBold() { richTextView.toggleBold(range: richTextView.selectedRange) }
    @objc func toggleItalic() { richTextView.toggleItalic(range: richTextView.selectedRange) }
    func toggleUnderline() { richTextView.toggleUnderline(range: richTextView.selectedRange) }
    @objc func toggleUnorderedList() { richTextView.toggleUnorderedList(range: richTextView.selectedRange) }
    @objc func toggleOrderedList() { richTextView.toggleOrderedList(range: richTextView.selectedRange) }
    func insertHorizontalRuler() { richTextView.replaceWithHorizontalRuler(at: richTextView.selectedRange) }
    
    func headerLevelForSelectedText() -> Header.HeaderType {
        let identifiers: Set<FormattingIdentifier> = (richTextView.selectedRange.length > 0) ?
            richTextView.formattingIdentifiersSpanningRange(richTextView.selectedRange) :
            richTextView.formattingIdentifiersForTypingAttributes()
        
        return [
            .header1: .h1, .header2: .h2, .header3: .h3,
            .header4: .h4, .header5: .h5, .header6: .h6
        ].first(where: { identifiers.contains($0.key) })?.value ?? .none
    }
}

private extension FormatBar {
    func setupAppearance() {
        backgroundColor = .systemGroupedBackground
        tintColor = .secondaryLabel
        highlightedTintColor = .systemBlue
        selectedTintColor = .systemBlue
        disabledTintColor = .systemGray4
        dividerTintColor = .separator
        overflowToggleIcon = UIImage(systemName: "ellipsis")!
        frame = CGRect(x: 0, y: 0, width: UIScreen.main.bounds.width + 44, height: 38)
        autoresizingMask = [.flexibleHeight]
    }
    
    func makeDismissButton(target: Any?, action: Selector) -> FormatBarItem {
        let button = FormatBarItem(image: UIImage(systemName: "keyboard.chevron.compact.down")!, identifier: "dismissKeyboard")
        button.addTarget(target, action: action, for: .touchUpInside)
        return button
    }
}

private extension FormatBarItem {
    func applyAccessibility(identifier: FormattingIdentifier) -> FormatBarItem {
        accessibilityLabel = identifier.accessibilityLabel
        accessibilityIdentifier = identifier.accessibilityIdentifier
        return self
    }
}

private extension OptionsTableViewController {
    func applyDeselectedTintColor(_ color: UIColor) -> OptionsTableViewController {
        cellDeselectedTintColor = color
        return self
    }
}
