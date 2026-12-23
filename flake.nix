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
          # フロントエンド
          nodejs_22
          pnpm_10

          # Rust（Tauri 本体）
          rustc
          cargo
          clippy
          rustfmt
          rust-analyzer
        ];

        # rust-analyzer が標準ライブラリの定義を参照するために必要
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
