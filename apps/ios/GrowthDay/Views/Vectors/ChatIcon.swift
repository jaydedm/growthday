import Foundation
import SwiftUI


struct ChatIcon: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        let width = rect.size.width
        let height = rect.size.height
        path.move(to: CGPoint(x: 0.875*width, y: 0.625*height))
        path.addCurve(to: CGPoint(x: 0.85059*width, y: 0.68393*height), control1: CGPoint(x: 0.875*width, y: 0.6471*height), control2: CGPoint(x: 0.86622*width, y: 0.6683*height))
        path.addCurve(to: CGPoint(x: 0.79167*width, y: 0.70834*height), control1: CGPoint(x: 0.83496*width, y: 0.69955*height), control2: CGPoint(x: 0.81377*width, y: 0.70834*height))
        path.addLine(to: CGPoint(x: 0.29167*width, y: 0.70834*height))
        path.addLine(to: CGPoint(x: 0.125*width, y: 0.875*height))
        path.addLine(to: CGPoint(x: 0.125*width, y: 0.20833*height))
        path.addCurve(to: CGPoint(x: 0.14941*width, y: 0.14941*height), control1: CGPoint(x: 0.125*width, y: 0.18623*height), control2: CGPoint(x: 0.13378*width, y: 0.16504*height))
        path.addCurve(to: CGPoint(x: 0.20833*width, y: 0.125*height), control1: CGPoint(x: 0.16504*width, y: 0.13378*height), control2: CGPoint(x: 0.18623*width, y: 0.125*height))
        path.addLine(to: CGPoint(x: 0.79167*width, y: 0.125*height))
        path.addCurve(to: CGPoint(x: 0.85059*width, y: 0.14941*height), control1: CGPoint(x: 0.81377*width, y: 0.125*height), control2: CGPoint(x: 0.83496*width, y: 0.13378*height))
        path.addCurve(to: CGPoint(x: 0.875*width, y: 0.20833*height), control1: CGPoint(x: 0.86622*width, y: 0.16504*height), control2: CGPoint(x: 0.875*width, y: 0.18623*height))
        path.addLine(to: CGPoint(x: 0.875*width, y: 0.625*height))
        path.closeSubpath()
        return path
    }
}
