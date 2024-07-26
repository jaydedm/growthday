import SwiftUI

struct JournalInput: View {
    var questions: [String]
    var autoFocus: Bool
    @Binding var responses: [String]
    @Binding var currentQuestionIndex: Int
    var saveToLocalStorage: (() -> Void)?
    
    @State private var isFocused: [Bool]
    
    init(questions: [String], autoFocus: Bool, responses: Binding<[String]>, currentQuestionIndex: Binding<Int>, saveToLocalStorage: (() -> Void)? = nil) {
        self.questions = questions
        self.autoFocus = autoFocus
        self._responses = responses
        self._currentQuestionIndex = currentQuestionIndex
        self.saveToLocalStorage = saveToLocalStorage
        _isFocused = State(initialValue: Array(repeating: false, count: questions.count))
    }
    
    var body: some View {
        VStack(alignment: .leading) {
            TabView(selection: $currentQuestionIndex) {
                ForEach(questions.indices, id: \.self) { index in
                    VStack(alignment: .leading) {
                        Text(questions[safe: index] ?? "")
                            .typography(.body)
                            .fontWeight(.bold)
                        
                        ZStack(alignment: .topLeading) {
                            RichTextEditorView(
                                content: Binding(
                                    get: {
                                        responses[safe: index] ?? ""
                                    },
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
                                    get: {
                                        isFocused.indices.contains(index) ? isFocused[index] : false
                                    },
                                    set: { _ in }
                                )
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
                if autoFocus && !isFocused.isEmpty {
                    isFocused[0] = true
                }
            }
            .onChange(of: currentQuestionIndex) { newValue in
                updateFocus(for: newValue)
            }
            .onChange(of: questions.count) { newValue in
                updateFocus(for: currentQuestionIndex)
            }
        }
    }
    
    private func updateFocus(for index: Int) {
        guard isFocused.indices.contains(index) else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
                for i in isFocused.indices {
                    isFocused[i] = (i == index)
                }
            }
        
    }
}
