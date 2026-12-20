import XCTest
import ContextCore
final class MCPTests: XCTestCase {
    func server() -> MCPServer { MCPServer(client:ServiceClient(paths:Paths(root:URL(fileURLWithPath:"/tmp/opencontext-nonexistent-tests")),token:"fixture")) }
    func testInitializationAndToolSchemas() {
        let mcp=server()
        XCTAssertNotNil(mcp.respond(["jsonrpc":"2.0","id":1,"method":"tools/list"])?["error"])
        let initResponse=mcp.respond(["jsonrpc":"2.0","id":2,"method":"initialize","params":["protocolVersion":"2025-06-18","capabilities":[:],"clientInfo":["name":"fixture","version":"1"]]])
        XCTAssertNotNil(initResponse?["result"])
        XCTAssertNil(mcp.respond(["jsonrpc":"2.0","method":"notifications/initialized"]))
        let result=mcp.respond(["jsonrpc":"2.0","id":3,"method":"tools/list"])?["result"] as? [String:Any]
        XCTAssertEqual((result?["tools"] as? [[String:Any]])?.count,4)
        XCTAssertEqual((mcp.respond(["jsonrpc":"2.0","id":4,"method":"unknown"])?["error"] as? [String:Any])?["code"] as? Int,-32601)
    }
    func testInvalidRequestsAndUnavailableService() {
        let mcp=server()
        XCTAssertNotNil(mcp.respond(["id":1])?["error"])
        _ = mcp.respond(["jsonrpc":"2.0","id":1,"method":"initialize","params":["protocolVersion":"2025-06-18"]])
        _ = mcp.respond(["jsonrpc":"2.0","method":"notifications/initialized"])
        let invalid=mcp.respond(["jsonrpc":"2.0","id":2,"method":"tools/call","params":["name":"search_memories","arguments":["project_id":"x","query":"x","status":"rejected"]]])
        XCTAssertNotNil(invalid?["error"])
        let result=mcp.respond(["jsonrpc":"2.0","id":3,"method":"tools/call","params":["name":"list_projects","arguments":[:]]])?["result"] as? [String:Any]
        XCTAssertEqual(result?["isError"] as? Bool,true)
    }
}
