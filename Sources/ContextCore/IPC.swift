import Foundation
import Darwin

public enum SocketIO {
    public static let maxBytes = 1_048_576
    public static func address(_ path: String) throws -> sockaddr_un {
        var addr = sockaddr_un(); addr.sun_family = sa_family_t(AF_UNIX)
        let bytes = path.utf8CString
        guard bytes.count <= MemoryLayout.size(ofValue: addr.sun_path) else { throw ContextError("Storage path is too long for a Unix socket. Set OPENCONTEXT_HOME to a shorter private directory.") }
        withUnsafeMutableBytes(of: &addr.sun_path) { dest in for (i, b) in bytes.enumerated() { dest[i] = UInt8(bitPattern: b) } }
        addr.sun_len = UInt8(MemoryLayout<sockaddr_un>.size); return addr
    }
    public static func configure(_ fd: Int32) {
        var yes: Int32 = 1; setsockopt(fd, SOL_SOCKET, SO_NOSIGPIPE, &yes, socklen_t(MemoryLayout.size(ofValue: yes)))
        var timeout = timeval(tv_sec: 4, tv_usec: 0)
        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &timeout, socklen_t(MemoryLayout.size(ofValue: timeout)))
        setsockopt(fd, SOL_SOCKET, SO_SNDTIMEO, &timeout, socklen_t(MemoryLayout.size(ofValue: timeout)))
    }
    public static func send(_ value: [String: Any], fd: Int32) throws {
        var data = try JSON.data(value); data.append(10)
        guard data.count <= maxBytes else { throw ContextError("Message exceeds size limit.") }
        try data.withUnsafeBytes { raw in
            var sent = 0
            while sent < data.count { let n = Darwin.write(fd, raw.baseAddress!.advanced(by: sent), data.count - sent); guard n > 0 else { throw ContextError("Service connection closed.") }; sent += n }
        }
    }
    public static func receive(fd: Int32) throws -> [String: Any] {
        var data = Data(); var buffer = [UInt8](repeating: 0, count: 8192)
        while data.count <= maxBytes {
            let n = Darwin.read(fd, &buffer, buffer.count)
            guard n > 0 else { throw ContextError("Service did not respond. Reopen OpenContext and retry.") }
            data.append(contentsOf: buffer.prefix(n))
            if let newline = data.firstIndex(of: 10) { guard newline <= maxBytes else { throw ContextError("Message exceeds size limit.") }; return try JSON.object(Data(data[..<newline])) }
        }
        throw ContextError("Message exceeds size limit.")
    }
}
public struct ServiceClient: Sendable {
    public let paths: Paths
    public let token: String
    public init(paths: Paths = Paths(), token: String) { self.paths = paths; self.token = token }
    public func call(_ action: String, _ params: [String: Any] = [:]) throws -> [String: Any] {
        let fd = socket(AF_UNIX, SOCK_STREAM, 0); guard fd >= 0 else { throw ContextError("Could not open local socket.") }; defer { close(fd) }
        SocketIO.configure(fd); var addr = try SocketIO.address(paths.socket)
        let result = withUnsafePointer(to: &addr) { $0.withMemoryRebound(to: sockaddr.self, capacity: 1) { connect(fd, $0, socklen_t(MemoryLayout<sockaddr_un>.size)) } }
        guard result == 0 else { throw ContextError("Local service unavailable. Open OpenContext, or restart it from Settings.") }
        try SocketIO.send(["token": token, "action": action, "params": params], fd: fd)
        let response = try SocketIO.receive(fd: fd)
        if let error = response["error"] as? String { throw ContextError(error) }
        return response
    }
}
