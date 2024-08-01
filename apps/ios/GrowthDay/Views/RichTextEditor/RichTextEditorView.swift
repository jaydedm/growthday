import SwiftUI
import UIKit
import Aztec

struct RichTextEditorView: UIViewControllerRepresentable {
    @Binding var content: String
    @Binding var contentHeight: Double?
    var isDisabled: Bool
    var isFocused: Binding<Bool>?
    var disableKeyboardClose: Bool?


    init(content: Binding<String>, isDisabled: Bool = false, isFocused: Binding<Bool>? = nil, contentHeight: Binding<Double?> = .constant(nil), disableKeyboardClose: Bool? = false) {
        self._content = content
        self.isDisabled = isDisabled
        self.disableKeyboardClose = disableKeyboardClose
        self.isFocused = isFocused
        self._contentHeight = contentHeight
    }

    func makeUIViewController(context: Context) -> RichTextEditorController {
        let controller = RichTextEditorController()
        controller.delegate = context.coordinator
        controller.initialContent = content
        controller.isFocused = isFocused
        return controller
    }

    func updateUIViewController(_ uiViewController: RichTextEditorController, context: Context) {
        if uiViewController.initialContent != content {
            uiViewController.initialContent = content
            uiViewController.editorView.setHTML(content)
        }

        uiViewController.editorView.richTextView.isEditable = !isDisabled

        if let isFocused = isFocused?.wrappedValue {
            if isFocused {
                uiViewController.editorView.richTextView.becomeFirstResponder()
            } else {
                if !(disableKeyboardClose ?? false){
                    uiViewController.editorView.richTextView.resignFirstResponder()
                }
            }
        }
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    class Coordinator: NSObject, RichTextEditorControllerDelegate {
        var parent: RichTextEditorView

        init(_ parent: RichTextEditorView) {
            self.parent = parent
        }

        func editorContentDidChange(_ content: String, _ contentHeight: Double) {
             DispatchQueue.main.async {
                 self.parent.content = content
             }
         }
         
         func editorContentHeightDidChange(_ contentHeight: Double) {
             DispatchQueue.main.async {
                 self.parent.contentHeight = contentHeight
             }
         }
    }
}
