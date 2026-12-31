{
  description = "pomocapy dev shell";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixpkgs-unstable";
  };

  outputs =
    { self, nixpkgs }:
    let
      system = "aarch64-darwin";
      pkgs = import nixpkgs { inherit system; };
    in
    {
      devShells.${system}.default = pkgs.mkShell {
        packages = with pkgs; [
          # Frontend
          nodejs_22
          pnpm_10

          # Icon generation (SVG to PNG)
          librsvg

          # Rust (Tauri)
          rustc
          cargo
          clippy
          rustfmt
          rust-analyzer
        ];

        # Lets rust-analyzer find the standard library sources
        RUST_SRC_PATH = "${pkgs.rustPlatform.rustLibSrc}";

        shellHook = ''
          echo "pomocapy dev shell"
          echo "  node  : $(node --version)"
          echo "  pnpm  : $(pnpm --version)"
          echo "  rustc : $(rustc --version)"
        '';
      };
    };
}
