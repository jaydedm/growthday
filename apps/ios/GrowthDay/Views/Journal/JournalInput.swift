import SwiftUI

struct JournalInput: View {
    var questions: [String]
    var autoFocus: Bool
    @Binding var responses: [String]
    @Binding var currentQuestionIndex: Int
    var saveToLocalStorage: (() -> Void)?
    
    init(questions: [String], autoFocus: Bool, responses: Binding<[String]>, currentQuestionIndex: Binding<Int>, saveToLocalStorage: (() -> Void)? = nil) {
        self.questions = questions
        self.autoFocus = autoFocus
        self._responses = responses
        self._currentQuestionIndex = currentQuestionIndex
        self.saveToLocalStorage = saveToLocalStorage
    }
    
    var body: some View {
        VStack(alignment: .leading) {
            TabView(selection: $currentQuestionIndex) {
                ForEach(Array(questions.enumerated()), id: \.offset) { index, question in
                    VStack(alignment: .leading) {
                        Text(questions[safe: index] ?? "")
                            .typography(.subHeading2)
                        
                        ZStack(alignment: .topLeading) {
                            RichTextEditorView(
                                content: Binding(
                                    get: { responses[safe: index] ?? "" },
                                    set: { newValue in
                                        if index < responses.count {
                                            responses[index] = newValue
                                        } else {
                                            responses.append(newValue)
                                        }
                                        saveToLocalStorage?()
                                    }
                                ),
                                isFocused: Binding(
                                    get: { index == currentQuestionIndex },
                                    set: { _ in }
                                ),
                                disableKeyboardClose: true
                            )
                            if responses[safe: index]?.isEmpty ?? true {
                                Text("Write your thoughts...")
                                    .typography(.body)
                                    .padding(.top, 8)
                                    .padding(.leading, 6)
                                    .allowsHitTesting(false)
                                    .opacity(0.3)
                            }
                        }
                        .padding(.bottom, 32)
                    }
                    .tag(index)
                }
            }
            .tabViewStyle(PageTabViewStyle(indexDisplayMode: questions.count > 1 ? .always : .never))
            .onAppear {
                UIPageControl.appearance().currentPageIndicatorTintColor = UIColor.orange
                UIPageControl.appearance().pageIndicatorTintColor = UIColor.lightGray
            }
        }
    }
}
