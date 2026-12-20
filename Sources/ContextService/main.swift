import Foundation
import Darwin
import ContextCore
import ContextStorage

let paths = Paths()
do {
    umask(0o077)
    try paths.prepare()
    let lockFD = open(paths.root.appendingPathComponent("service.lock").path, O_CREAT | O_RDWR, 0o600)
    guard lockFD >= 0, flock(lockFD, LOCK_EX | LOCK_NB) == 0 else { throw ContextError("OpenContext service is already running.") }
    let owner = try ProcessInfo.processInfo.environment["OPENCONTEXT_OWNER_TOKEN"] ?? Credentials.token(account: "owner", create: true)
    var supervisor: DispatchSourceTimer?
    if let parent = ProcessInfo.processInfo.environment["OPENCONTEXT_PARENT_PID"].flatMap(Int32.init) {
        let timer = DispatchSource.makeTimerSource(queue: .global())
        timer.schedule(deadline: .now()+2, repeating:2)
        timer.setEventHandler { if getppid() != parent { exit(0) } }; timer.resume(); supervisor=timer
    }
    defer { supervisor?.cancel() }
    let store = try Store(path: paths.root.appendingPathComponent("memory.sqlite").path, ownerToken: owner)
    let listener = socket(AF_UNIX, SOCK_STREAM, 0)
    guard listener >= 0 else { throw ContextError("Cannot create service socket.") }
    unlink(paths.socket)
    var addr = try SocketIO.address(paths.socket)
    let bound = withUnsafePointer(to: &addr) { $0.withMemoryRebound(to: sockaddr.self, capacity: 1) { bind(listener, $0, socklen_t(MemoryLayout<sockaddr_un>.size)) } }
    guard bound == 0, listen(listener, 16) == 0 else { throw ContextError("Cannot bind service socket.") }
    chmod(paths.socket, 0o600)
    while true {
        let client = accept(listener,nil,nil)
        if client < 0 { continue }
        SocketIO.configure(client)
        do { try SocketIO.send(try store.handle(SocketIO.receive(fd: client)), fd: client) }
        catch { try? SocketIO.send(["error": error.localizedDescription], fd: client) }
        close(client)
    }
} catch { FileHandle.standardError.write(Data("OpenContext service: \(error.localizedDescription)\n".utf8)); exit(1) }
