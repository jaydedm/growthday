import Foundation
import SwiftUI

@Observable class TabNavigatorModel {
    var selectedTab: Int = 0

    func navigate(tabName: AuthenticatedTabItems) {
        switch tabName {
            case .home: selectedTab = 0
            case .learn: selectedTab = 1
            case .search: selectedTab = 2
            case .menu: selectedTab = 3
        }
    }
}
