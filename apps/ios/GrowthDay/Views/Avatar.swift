import SwiftUI
import Kingfisher

struct AvatarView: View {
    var name: String
    var imageInput: ImageInput? = nil
    var size: CGFloat = 100
    var foreground: Color = .white
    var background: Color = .gray
    var showBorder: Bool = true
    var borderColor: Color = .accent
    var borderWidth: Double = 2

    var body: some View {
        ZStack {
            if let urlString = imageInput?.URL, !urlString.isEmpty, let url = URL(string: urlString) {
                KFImage(url)
                    .placeholder {
                        ProgressView()
                    }
                    .resizable()
                    .scaledToFill()
                    .frame(width: size, height: size)
                    .clipShape(Circle())
                    .padding(showBorder ? 4 : 0)
                    .background(Circle().stroke(borderColor, lineWidth: showBorder ? borderWidth : 0))

            } else {
                Text(initials)
                    .font(.system(size: size / 2))
                    .foregroundColor(foreground)
                    .frame(width: size, height: size)
                    .background(background)
                    .clipShape(Circle())
                    .padding(showBorder ? 4 : 0)
                    .background(Circle().stroke(borderColor, lineWidth: showBorder ? borderWidth : 0))
            }
        }
        .frame(width: size + (showBorder ? 8 : 0), height: size + (showBorder ? 6 : 0))
    }

    private var initials: String {
        let components = name.split(separator: " ")
        let firstInitial = components.first?.prefix(1) ?? ""
        let secondInitial = components.dropFirst().first?.prefix(1) ?? ""
        return "\(firstInitial)\(secondInitial)"
    }
}

struct AvatarView_Previews: PreviewProvider {
    static var previews: some View {
        AvatarView(name: "John Doe", showBorder: true)
    }
}
