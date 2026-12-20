import Foundation
import ContextCore

let args = Array(CommandLine.arguments.dropFirst())
func option(_ name: String) -> String? { guard let i = args.firstIndex(of: name), i+1 < args.count else { return nil }; return args[i+1] }
do {
    if args.isEmpty || args.contains("--help") {
        print("""
        OpenContext 0.1.0 — local project memory
        opencontext status --json
        opencontext projects list
        opencontext search --project <id> --query "styling conventions"
        opencontext memory propose --project <id> --type decision --content "Use style tokens"
        opencontext mcp serve --grant <keychain-account>

        Open the macOS app to start the service and authorize projects/clients.
        OPENCONTEXT_HOME overrides the private storage directory.
        """)
    } else {
        if args.starts(with:["mcp","serve"]), option("--grant") == nil, ProcessInfo.processInfo.environment["OPENCONTEXT_TOKEN"] == nil { throw ContextError("MCP requires an explicit project grant. Configure a client in the OpenContext app.") }
        let token = try option("--grant").map { try Credentials.token(account: $0) } ?? ProcessInfo.processInfo.environment["OPENCONTEXT_TOKEN"] ?? Credentials.token(account: "owner")
        let client = ServiceClient(token: token)
        if args.starts(with: ["mcp","serve"]) { MCPServer(client: client).serve() }
        else {
            let result: [String:Any]
            switch args.first {
            case "status": result = try client.call("status")
            case "projects": result = try client.call("projects")
            case "search": result = try client.call("search",["project_id":option("--project") ?? "", "query":option("--query") ?? ""])
            case "memory" where args.dropFirst().first == "propose": result = try client.call("propose",["project_id":option("--project") ?? "","type":option("--type") ?? "decision","content":option("--content") ?? "","source_reference":"CLI submission"])
            default: throw ContextError("Unknown command. Run opencontext --help.")
            }; print(JSON.string(result))
        }
    }
} catch { FileHandle.standardError.write(Data("opencontext: \(error.localizedDescription)\n".utf8)); exit(1) }
