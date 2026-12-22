import XCTest
@testable import react_native_theoplayer

final class THEOplayerRCTViewTests: XCTestCase {
    @MainActor
    func testConfigUpdateKeepsPlayerAndDoesNotNotifyReadyAgain() throws {
        let view = THEOplayerRCTView()
        var readyCount = 0
        view.onNativePlayerReady = { _ in readyCount += 1 }

        view.setConfig(configDict: ["chromeless": true])
        let player = try XCTUnwrap(view.player)
        view.setConfig(configDict: ["chromeless": false])

        let readyNotificationsDelivered = expectation(description: "Queued ready notifications delivered")
        DispatchQueue.main.async {
            readyNotificationsDelivered.fulfill()
        }
        wait(for: [readyNotificationsDelivered], timeout: 5)

        XCTAssertTrue(view.player === player)
        XCTAssertEqual(readyCount, 1)
    }
}
