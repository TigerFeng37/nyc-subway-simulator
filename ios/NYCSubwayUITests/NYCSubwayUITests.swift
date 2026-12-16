import XCTest

final class NYCSubwayUITests: XCTestCase {
    @MainActor
    func testUnionSquareOnHigh() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let web = app.webViews.firstMatch
        // WebKit maps aria-haspopup to Other and aria-pressed to Switch.
        let controls = web.descendants(matching: .any)
        let gallery = controls.matching(NSPredicate(format: "label BEGINSWITH %@", "View all ")).firstMatch
        XCTAssertTrue(gallery.waitForExistence(timeout: 20))
        let ride = web.buttons["Ride"]
        XCTAssertFalse(ride.exists)
        gallery.tap()
        let unionSquare = web.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "14 St–Union Sq")).firstMatch
        XCTAssertTrue(unionSquare.waitForExistence(timeout: 10))
        unionSquare.tap()
        XCTAssertTrue(ride.waitForExistence(timeout: 10))
        controls["Settings"].firstMatch.tap()
        controls["High"].firstMatch.tap()
        XCTAssertEqual(controls["High"].firstMatch.value as? String, "1")
        controls["Close"].firstMatch.tap()
        ride.tap()
        // The HUD is constructed behind the loading overlay during shader compilation.
        XCTAssertTrue(web.buttons["Cancel"].waitForNonExistence(timeout: 120))
        let pause = web.buttons["Pause (P)"]
        XCTAssertTrue(pause.waitForExistence(timeout: 15))
        XCTAssertEqual(controls["Platform view"].firstMatch.value as? String, "1")
        let platform = XCTAttachment(screenshot: app.screenshot())
        platform.lifetime = .keepAlways
        add(platform)
        web.buttons["Riding Drive"].tap()
        XCTAssertTrue(web.buttons["Power"].waitForExistence(timeout: 15))
        XCTAssertEqual(controls["Cab view"].firstMatch.value as? String, "1")
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        // Wait for the web content to reflow after UIKit rotates the window.
        let doors = web.buttons["Close doors"]
        XCTAssertTrue(doors.waitForExistence(timeout: 10))
        XCTAssertGreaterThan(doors.frame.midX, web.frame.midX)
        doors.tap()
        XCTAssertTrue(web.staticTexts["Ready to depart"].waitForExistence(timeout: 20))
        web.buttons["Power"].tap()
        XCTAssertTrue(web.buttons["Doors locked"].waitForExistence(timeout: 10))
        let cab = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        cab.lifetime = .keepAlways
        add(cab)
        pause.tap()
        XCTAssertTrue(web.buttons["Resume trip"].waitForExistence(timeout: 10))
    }
}
