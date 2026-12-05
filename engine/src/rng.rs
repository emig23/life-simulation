/// Seeded random number generator (SplitMix64).
/// The same seed always gives the same sequence, so every run can be repeated.
pub struct Rng {
    state: u64,
}

impl Rng {
    pub fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    pub fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut value = self.state;
        value = (value ^ (value >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        value = (value ^ (value >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        value ^ (value >> 31)
    }

    /// Uniform number in [0, 1).
    pub fn next_f64(&mut self) -> f64 {
        (self.next_u64() >> 11) as f64 / (1u64 << 53) as f64
    }

    /// Uniform number in [min, max).
    pub fn range(&mut self, min: f64, max: f64) -> f64 {
        min + (max - min) * self.next_f64()
    }

    /// Normally distributed number, using the Box-Muller transform.
    pub fn normal(&mut self, mean: f64, std_dev: f64) -> f64 {
        let first = 1.0 - self.next_f64();
        let second = self.next_f64();
        let standard = (-2.0 * first.ln()).sqrt() * (2.0 * std::f64::consts::PI * second).cos();
        mean + std_dev * standard
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn matches_reference_splitmix64_output() {
        let mut rng = Rng::new(0);
        assert_eq!(rng.next_u64(), 0xE220_A839_7B1D_CDAF);
        assert_eq!(rng.next_u64(), 0x6E78_9E6A_A1B9_65F4);
        assert_eq!(rng.next_u64(), 0x06C4_5D18_8009_454F);
    }

    #[test]
    fn same_seed_gives_same_sequence() {
        let mut first = Rng::new(48213);
        let mut second = Rng::new(48213);
        for _ in 0..1000 {
            assert_eq!(first.next_u64(), second.next_u64());
        }
    }

    #[test]
    fn different_seeds_give_different_sequences() {
        let mut first = Rng::new(1);
        let mut second = Rng::new(2);
        let first_values: Vec<u64> = (0..10).map(|_| first.next_u64()).collect();
        let second_values: Vec<u64> = (0..10).map(|_| second.next_u64()).collect();
        assert_ne!(first_values, second_values);
    }

    #[test]
    fn next_f64_stays_between_zero_and_one() {
        let mut rng = Rng::new(7);
        for _ in 0..10_000 {
            let value = rng.next_f64();
            assert!((0.0..1.0).contains(&value));
        }
    }

    #[test]
    fn range_stays_within_bounds() {
        let mut rng = Rng::new(7);
        for _ in 0..10_000 {
            let value = rng.range(-3.0, 5.0);
            assert!((-3.0..5.0).contains(&value));
        }
    }

    #[test]
    fn normal_has_expected_mean_and_spread() {
        let mut rng = Rng::new(7);
        let sample_count = 100_000;
        let samples: Vec<f64> = (0..sample_count).map(|_| rng.normal(2.0, 0.5)).collect();
        let mean = samples.iter().sum::<f64>() / sample_count as f64;
        let variance = samples
            .iter()
            .map(|value| (value - mean).powi(2))
            .sum::<f64>()
            / sample_count as f64;
        assert!((mean - 2.0).abs() < 0.01, "mean was {mean}");
        assert!(
            (variance.sqrt() - 0.5).abs() < 0.01,
            "spread was {}",
            variance.sqrt()
        );
    }
}
