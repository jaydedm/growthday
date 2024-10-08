import SwiftUI


extension ScrollView {
    func trackScrolling(for coordinateSpace: String) -> some View {
        return self
            .coordinateSpace(name: coordinateSpace)
    }
}

extension ScrollViewReader {
    func onScrolled(coordinateSpace: String, _ perform: @escaping (Double) -> Void) -> some View {
        self.background {
            GeometryReader {
                Color.clear.preference(
                    key: ViewOffsetKey.self,
                    value: -$0.frame(in: .named(coordinateSpace)).origin.y
                )
            }
        }
        .onPreferenceChange(ViewOffsetKey.self) {
            perform(Double($0))
        }
    }
}

struct ViewOffsetKey: PreferenceKey {
    typealias Value = CGFloat
    static var defaultValue = CGFloat.zero
    static func reduce(value: inout Value, nextValue: () -> Value) {
        value += nextValue()
    }
}
