import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func DailyCallToolbar(title: String, onLeave: @escaping () -> ()) -> some ToolbarContent {
            ToolbarItem(placement: .topBarLeading) {
                Text(title)
                    .typography(.subHeading1)
            }
            
            ToolbarItem(placement: .topBarTrailing) {
                Button(role: .destructive) {
                    onLeave()
                } label: {
                    Image(systemName: "rectangle.portrait.and.arrow.right")
                        .font(.system(size: 12))
                        .foregroundStyle(.white)
                }
                .frame(width: 32, height: 32)
                .background(.red)
                .cornerRadius(8)
            }
    }
   
}


