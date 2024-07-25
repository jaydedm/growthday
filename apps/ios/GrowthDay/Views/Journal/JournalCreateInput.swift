import SwiftUI

struct JournalCreateInput: View {
    @Binding var model: CreateJournalModel
    var saveToLocalStorage: () -> Void
    var loadFromLocalStorage: () -> Void

    var body: some View {
        VStack(alignment: .leading) {
            TabView(selection: $model.currentQuestionIndex) {
                ForEach(model.questions.indices, id: \.self) { index in
                    VStack(alignment: .leading) {
                        Text(model.questions[safe: index] ?? "")
                            .font(.headline)
                            .fontWeight(.bold)

                        ZStack(alignment: .topLeading) {
                            RichTextEditorView(
                                content: Binding(
                                    get: {
                                        model.responses[safe: index] ?? ""
                                    },
                                    set: { newValue in
                                        if index < model.responses.count {
                                            model.responses[index] = newValue
                                        } else {
                                            model.responses.append(newValue)
                                        }
                                        saveToLocalStorage()
                                    }
                                ),
                                isFocused: Binding(
                                    get: {
                                        model.isFocused.indices.contains(index) ? model.isFocused[index] : false
                                    },
                                    set: { newValue in
                                        if model.isFocused.indices.contains(index) {
                                            model.isFocused[index] = newValue
                                        }
                                    }
                                )
                            )
                            if model.responses[safe: index]?.isEmpty ?? true {
                                Text("Write your thoughts...")
                                    .padding(.top, 4)
                                    .padding(.leading, 6)
                                    .allowsHitTesting(false)
                                    .opacity(0.3)
                            }
                        }
                        .padding(.bottom, 32)
                    }
                    .padding(.horizontal, 8)
                    .tag(index)
                }
            }
            .tabViewStyle(PageTabViewStyle(indexDisplayMode: model.questions.count > 1 ? .always : .never))
            .onAppear {
                UIPageControl.appearance().currentPageIndicatorTintColor = UIColor.orange
                UIPageControl.appearance().pageIndicatorTintColor = UIColor.lightGray
                loadFromLocalStorage()
            }
            .onChange(of: model.currentQuestionIndex) { newValue in
                model.isFocused[model.currentQuestionIndex] = true
            }
        }
    }
}
