import Foundation
import Security

public enum MemoryType: String, CaseIterable, Codable { case architecture, convention, preference, decision, taskState = "task_state", troubleshooting, constraint }
public enum MemoryStatus: String, CaseIterable, Codable { case suggested, approved, superseded, rejected }
public struct ContextError: LocalizedError { public let message: String; public init(_ message: String) { self.message = message }; public var errorDescription: String? { message } }
public struct Paths: Sendable {
    public let root: URL
    public init(root: URL? = nil) {
        self.root = root ?? ProcessInfo.processInfo.environment["OPENCONTEXT_HOME"].map { URL(fileURLWithPath: $0) } ?? FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Application Support/OpenContext")
    }
    public var socket: String { root.appendingPathComponent("service.sock").path }
    public func prepare() throws { try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700]); try FileManager.default.setAttributes([.posixPermissions: 0o700], ofItemAtPath: root.path) }
}
public enum Credentials {
    public static func token(account: String, create: Bool = false) throws -> String {
        let query: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "org.opencontext.local", kSecAttrAccount as String: account]
        var item: CFTypeRef?
        let status = SecItemCopyMatching(query.merging([kSecReturnData as String: true, kSecMatchLimit as String: kSecMatchLimitOne]) { _, n in n } as CFDictionary, &item)
        if status == errSecSuccess, let data = item as? Data, let value = String(data: data, encoding: .utf8) { return value }
        guard status == errSecItemNotFound, create else { throw ContextError("Cannot access OpenContext credentials in Keychain (\(status)). Open the app first.") }
        let value = randomToken()
        var add = query; add[kSecValueData as String] = Data(value.utf8); add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        let result = SecItemAdd(add as CFDictionary, nil)
        guard result == errSecSuccess else { throw ContextError("Could not save credential in Keychain (\(result)).") }
        return value
    }
    public static func randomToken() -> String { UUID().uuidString + UUID().uuidString }
}
public enum JSON {
    public static func data(_ value: Any) throws -> Data { try JSONSerialization.data(withJSONObject: value, options: [.sortedKeys]) }
    public static func string(_ value: Any) -> String { (try? String(data: data(value), encoding: .utf8)) ?? "{}" }
    public static func object(_ data: Data) throws -> [String: Any] { guard let result = try JSONSerialization.jsonObject(with: data) as? [String: Any] else { throw ContextError("Expected JSON object.") }; return result }
}
public enum Validation {
    public static func content(_ raw: String) throws -> String {
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, text.count <= 4000 else { throw ContextError("Memory must contain 1–4,000 characters.") }
        let patterns = ["(?i)-----BEGIN .*PRIVATE KEY-----", "(?i)\\b(sk-[a-z0-9_-]{16,}|gh[pousr]_[a-z0-9]{20,}|AKIA[A-Z0-9]{16})", "(?i)(api[_ -]?key|password|secret|access[_ -]?token)\\s*[:=]\\s*[^\\s]{6,}"]
        if patterns.contains(where: { text.range(of: $0, options: .regularExpression) != nil }) { throw ContextError("Possible secret detected. Remove credentials before saving.") }
        return text
    }
    public static func normalized(_ text: String) -> String { text.lowercased().split(whereSeparator: { $0.isWhitespace }).joined(separator: " ") }
}
