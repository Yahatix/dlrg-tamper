{
  inputs = {
    nixpkgs.url = "nixpkgs/release-24.11";
  };

  outputs = { self, nixpkgs }:
    let
      system = "x86_64-linux";
      pkgs = nixpkgs.legacyPackages.${system};
    in
    {
      devShells.${system}.default = pkgs.mkShell {
        name = "DLRG-Tamper env";
        packages = with pkgs; [
          nodejs
          pnpm
        ];
      };
    };
}
