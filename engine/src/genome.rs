use wasm_bindgen::prelude::*;

use crate::rng::Rng;

pub const MIN_GENE: f64 = 0.2;
pub const MAX_GENE: f64 = 5.0;

/// Names one gene, so the browser can ask about a trait by name.
#[wasm_bindgen]
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Gene {
    Size,
    Speed,
    Sense,
}

/// A creature's inherited traits. Each gene is a multiplier, where 1.0 is the starting value.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Genome {
    pub size: f64,
    pub speed: f64,
    pub sense: f64,
}

impl Genome {
    pub fn new(size: f64, speed: f64, sense: f64) -> Self {
        Self {
            size: clamp_gene(size),
            speed: clamp_gene(speed),
            sense: clamp_gene(sense),
        }
    }

    pub fn starting() -> Self {
        Self::new(1.0, 1.0, 1.0)
    }

    pub fn get(&self, gene: Gene) -> f64 {
        match gene {
            Gene::Size => self.size,
            Gene::Speed => self.speed,
            Gene::Sense => self.sense,
        }
    }

    /// A copy where each gene shifts by a small random amount.
    /// `strength` is the typical size of a shift (the standard deviation).
    pub fn mutated(&self, rng: &mut Rng, strength: f64) -> Self {
        Self::new(
            self.size + rng.normal(0.0, strength),
            self.speed + rng.normal(0.0, strength),
            self.sense + rng.normal(0.0, strength),
        )
    }
}

fn clamp_gene(value: f64) -> f64 {
    value.clamp(MIN_GENE, MAX_GENE)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn starting_genome_has_every_gene_at_one() {
        assert_eq!(Genome::starting(), Genome::new(1.0, 1.0, 1.0));
        assert_eq!(Genome::starting().size, 1.0);
    }

    #[test]
    fn new_keeps_genes_inside_the_allowed_range() {
        let genome = Genome::new(-1.0, 0.0, 99.0);
        assert_eq!(genome.size, MIN_GENE);
        assert_eq!(genome.speed, MIN_GENE);
        assert_eq!(genome.sense, MAX_GENE);
    }

    #[test]
    fn new_leaves_genes_inside_the_range_unchanged() {
        let genome = Genome::new(0.5, 1.5, 3.0);
        assert_eq!(
            genome,
            Genome {
                size: 0.5,
                speed: 1.5,
                sense: 3.0
            }
        );
    }

    #[test]
    fn get_returns_the_named_gene() {
        let genome = Genome::new(0.5, 1.5, 2.5);
        assert_eq!(genome.get(Gene::Size), 0.5);
        assert_eq!(genome.get(Gene::Speed), 1.5);
        assert_eq!(genome.get(Gene::Sense), 2.5);
    }

    #[test]
    fn zero_strength_mutation_changes_nothing() {
        let mut rng = Rng::new(1);
        let genome = Genome::new(0.8, 1.2, 1.5);
        assert_eq!(genome.mutated(&mut rng, 0.0), genome);
    }

    #[test]
    fn mutation_shifts_genes_by_about_the_given_strength() {
        let mut rng = Rng::new(1);
        let parent = Genome::starting();
        let sample_count = 20_000;
        let shifts: Vec<f64> = (0..sample_count)
            .map(|_| parent.mutated(&mut rng, 0.05).speed - parent.speed)
            .collect();
        let mean = shifts.iter().sum::<f64>() / sample_count as f64;
        let spread =
            (shifts.iter().map(|shift| shift.powi(2)).sum::<f64>() / sample_count as f64).sqrt();
        assert!(mean.abs() < 0.002, "mean shift was {mean}");
        assert!((spread - 0.05).abs() < 0.002, "spread was {spread}");
    }

    #[test]
    fn mutation_never_leaves_the_allowed_range() {
        let mut rng = Rng::new(1);
        let mut genome = Genome::new(MAX_GENE, MIN_GENE, 1.0);
        for _ in 0..10_000 {
            genome = genome.mutated(&mut rng, 0.5);
            for gene in [genome.size, genome.speed, genome.sense] {
                assert!((MIN_GENE..=MAX_GENE).contains(&gene));
            }
        }
    }
}
