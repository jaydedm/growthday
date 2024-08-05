import SwiftUI
import UIKit
import Aztec

struct RichTextEditorView: UIViewControllerRepresentable {
    @Binding var content: String
    var isDisabled: Bool
    var isFocused: Binding<Bool>?
    var autoFocus: Bool?

    init(content: Binding<String>, isDisabled: Bool = false, isFocused: Binding<Bool>? = nil, autoFocus: Bool? = false) {
        self._content = content
        self.isFocused = isFocused
        self.isDisabled = isDisabled
        self.autoFocus = autoFocus
    }

    func makeUIViewController(context: Context) -> RichTextEditorController {
        let controller = RichTextEditorController()
        controller.delegate = context.coordinator
        controller.initialContent = content
        controller.isFocused = isFocused
        controller.autoFocus = autoFocus
        return controller
    }

    func updateUIViewController(_ uiViewController: RichTextEditorController, context: Context) {
        if uiViewController.initialContent != content {
            uiViewController.initialContent = content
            uiViewController.editorView.setHTML(content)
        }

        uiViewController.editorView.richTextView.isEditable = !isDisabled

        if autoFocus != nil && autoFocus != context.coordinator.previousAutoFocus {
            if autoFocus ?? false {
                DispatchQueue.main.async {
                    uiViewController.richTextView.becomeFirstResponder()
                }
            }
            context.coordinator.previousAutoFocus = autoFocus
        }
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    class Coordinator: NSObject, RichTextEditorControllerDelegate {
        var parent: RichTextEditorView
        var previousAutoFocus: Bool?

        init(_ parent: RichTextEditorView) {
            self.parent = parent
            self.previousAutoFocus = parent.autoFocus
        }

        func editorContentDidChange(_ content: String) {
            DispatchQueue.main.async {
                self.parent.content = content
            }
        }
    }
}
