//! Long-running checks that the default settings give a healthy, evolving population.

use engine::creature::Creature;
use engine::genome::MIN_GENE;
use engine::world::{World, WorldConfig};

const STEP: f64 = 1.0 / 60.0;
const SEEDS: u64 = 20;
const MINUTES: usize = 30;

fn average(creatures: &[Creature], gene: fn(&Creature) -> f64) -> f64 {
    creatures.iter().map(gene).sum::<f64>() / creatures.len() as f64
}

#[test]
#[ignore = "slow: run with cargo test --release -- --ignored"]
fn populations_survive_and_traits_settle_away_from_the_limits() {
    for seed in 1..=SEEDS {
        let mut world = World::new(WorldConfig::default(), seed);
        let mut largest_population = 0;

        for _ in 0..MINUTES * 60 * 60 {
            world.step(STEP);
            largest_population = largest_population.max(world.creatures.len());
            assert!(
                !world.creatures.is_empty(),
                "seed {seed} died out after {:.0} seconds",
                world.time
            );
        }

        let size = average(&world.creatures, |creature| creature.genome.size);
        let speed = average(&world.creatures, |creature| creature.genome.speed);
        let sense = average(&world.creatures, |creature| creature.genome.sense);
        println!(
            "seed {seed}: population {} (peak {largest_population}), size {size:.2}, speed {speed:.2}, sense {sense:.2}",
            world.creatures.len()
        );

        assert!(
            largest_population <= 150,
            "seed {seed} peaked at {largest_population}"
        );
        assert!(
            size >= 2.0 * MIN_GENE,
            "seed {seed} shrank to an average size of {size:.2}"
        );
        assert!(
            speed <= 4.0,
            "seed {seed} ran away to an average speed of {speed:.2}"
        );
    }
}
