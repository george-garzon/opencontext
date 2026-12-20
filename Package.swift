// swift-tools-version: 6.0
import PackageDescription
let package = Package(
    name: "OpenContext", platforms: [.macOS(.v15)],
    products: [.executable(name: "OpenContextApp", targets: ["OpenContextApp"]), .executable(name: "opencontext", targets: ["ContextCLI"]), .executable(name: "opencontext-service", targets: ["ContextService"])],
    targets: [
        .systemLibrary(name: "CSQLite"),
        .target(name: "ContextCore"),
        .target(name: "ContextStorage", dependencies: ["ContextCore", "CSQLite"]),
        .executableTarget(name: "ContextService", dependencies: ["ContextCore", "ContextStorage"]),
        .executableTarget(name: "ContextCLI", dependencies: ["ContextCore"]),
        .executableTarget(name: "OpenContextApp", dependencies: ["ContextCore"]),
        .testTarget(name: "ContextTests", dependencies: ["ContextCore", "ContextStorage"])
    ], swiftLanguageModes: [.v5]
)
