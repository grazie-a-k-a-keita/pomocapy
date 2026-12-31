fn main() {
    // Rust from Nix links libiconv from the Nix store, which other Macs do not have.
    // The app never calls it, so drop every library that is linked but unused.
    println!("cargo:rustc-link-arg-bins=-Wl,-dead_strip_dylibs");
    tauri_build::build()
}
