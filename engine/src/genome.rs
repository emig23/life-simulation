pub const MIN_GENE: f64 = 0.2;
pub const MAX_GENE: f64 = 5.0;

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
}