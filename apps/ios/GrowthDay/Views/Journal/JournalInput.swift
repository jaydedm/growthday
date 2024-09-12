import SwiftUI

struct JournalInput: View {
    var questions: [String]
    @Binding var responses: [String]
    @Binding var currentQuestionIndex: Int
    var saveToLocalStorage: (() -> Void)?
    var label: String? = nil

    init(questions: [String], responses: Binding<[String]>, currentQuestionIndex: Binding<Int>, saveToLocalStorage: (() -> Void)? = nil, label: String? = nil) {
        self.questions = questions
        self._responses = responses
        self._currentQuestionIndex = currentQuestionIndex
        self.saveToLocalStorage = saveToLocalStorage
        self.label = label
    }

    var body: some View {
        VStack(alignment: .leading) {
            TabView(selection: $currentQuestionIndex) {
                ForEach(Array(questions.enumerated()), id: \.offset) { index, question in
                    VStack(alignment: .leading) {
                        if let label {
                            RichTextReaderView(Binding(get: { label }, set: { _ in }))
                                .lineLimit(10)
                                .truncationMode(.tail)
                        } else {
                            Text(question)
                                .typography(.subHeading2)
                        }
                      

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
                                    autoFocus: index == currentQuestionIndex
                                )
                                if responses[safe: index]?.isEmpty ?? true {
                                    Text("Write your thoughts...")
                                        .typography(.body)
                                        .padding(.top, 8)
                                        .padding(.leading, 6)
                                        .allowsHitTesting(false)
                                        .opacity(0.3)
                                }
                            }.padding(.bottom, 32)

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
