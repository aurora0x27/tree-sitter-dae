import XCTest
import SwiftTreeSitter
import TreeSitterDae

final class TreeSitterDaeTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_dae())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Dae grammar")
    }
}
