use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn sum_squares(values: &[f32]) -> f32 {
    values.iter().map(|value| value * value).sum()
}
