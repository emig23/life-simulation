pub mod creature;
pub mod genome;
pub mod history;
pub mod rng;
pub mod simulation;
pub mod world;

use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn engine_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn engine_version_matches_package_version() {
        assert_eq!(engine_version(), "0.1.0");
    }
}
