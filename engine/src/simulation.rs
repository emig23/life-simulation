use wasm_bindgen::prelude::*;

use crate::genome::Gene;
use crate::history::HISTORY_STRIDE;
use crate::world::{World, WorldConfig};

/// The world always advances in steps of this size, however fast the screen draws.
pub const STEP_SECONDS: f64 = 1.0 / 60.0;

/// Upper limit on catch-up work in one call, so a long pause cannot freeze the page.
const MAX_STEPS_PER_ADVANCE: u32 = 240;

/// Numbers per creature in `creatureData`, in this order:
/// id, x, y, heading, radius, sense radius, size gene, speed gene.
pub const CREATURE_STRIDE: usize = 8;

#[wasm_bindgen(js_name = creatureStride)]
pub fn creature_stride() -> usize {
    CREATURE_STRIDE
}

#[wasm_bindgen(js_name = historyStride)]
pub fn history_stride() -> usize {
    HISTORY_STRIDE
}

/// The browser's handle to a running world.
#[wasm_bindgen]
pub struct Simulation {
    world: World,
    seed: u32,
    unsimulated_seconds: f64,
}

#[wasm_bindgen]
impl Simulation {
    #[wasm_bindgen(constructor)]
    pub fn new(seed: u32) -> Simulation {
        Simulation {
            world: World::new(WorldConfig::default(), u64::from(seed)),
            seed,
            unsimulated_seconds: 0.0,
        }
    }

    /// Runs as many fixed steps as fit in the elapsed time and keeps the remainder for next call.
    /// Returns how many steps ran.
    pub fn advance(&mut self, elapsed_seconds: f64) -> u32 {
        self.unsimulated_seconds += elapsed_seconds.max(0.0);
        let mut steps = 0;
        while self.unsimulated_seconds >= STEP_SECONDS && steps < MAX_STEPS_PER_ADVANCE {
            self.world.step(STEP_SECONDS);
            self.unsimulated_seconds -= STEP_SECONDS;
            steps += 1;
        }
        if steps == MAX_STEPS_PER_ADVANCE {
            // Drop time we cannot catch up on, for example after the tab was in the background.
            self.unsimulated_seconds = 0.0;
        }
        steps
    }

    #[wasm_bindgen(js_name = creatureData)]
    pub fn creature_data(&self) -> Vec<f64> {
        let config = &self.world.config;
        let mut data = Vec::with_capacity(self.world.creatures.len() * CREATURE_STRIDE);
        for creature in &self.world.creatures {
            data.extend_from_slice(&[
                creature.id as f64,
                creature.x,
                creature.y,
                creature.heading,
                creature.radius(config),
                creature.sense_radius(config),
                creature.genome.size,
                creature.genome.speed,
            ]);
        }
        data
    }

    /// Food positions as x, y pairs.
    #[wasm_bindgen(js_name = foodData)]
    pub fn food_data(&self) -> Vec<f64> {
        let mut data = Vec::with_capacity(self.world.food.len() * 2);
        for food in &self.world.food {
            data.push(food.x);
            data.push(food.y);
        }
        data
    }

    /// The recorded history, oldest first. See `HISTORY_STRIDE` for the layout.
    #[wasm_bindgen(js_name = historyData)]
    pub fn history_data(&self) -> Vec<f64> {
        let samples = self.world.history.samples();
        let mut data = Vec::with_capacity(samples.len() * HISTORY_STRIDE);
        for sample in samples {
            data.extend_from_slice(&[
                sample.time,
                sample.population,
                sample.food,
                sample.average_size,
                sample.average_speed,
                sample.average_sense,
            ]);
        }
        data
    }

    /// How many living creatures fall into each of `bin_count` equal bins between `min` and `max`.
    #[wasm_bindgen(js_name = geneHistogram)]
    pub fn gene_histogram(&self, gene: Gene, bin_count: usize, min: f64, max: f64) -> Vec<u32> {
        self.world.gene_histogram(gene, bin_count, min, max)
    }

    #[wasm_bindgen(getter)]
    pub fn seed(&self) -> u32 {
        self.seed
    }

    #[wasm_bindgen(getter)]
    pub fn population(&self) -> u32 {
        self.world.creatures.len() as u32
    }

    #[wasm_bindgen(getter, js_name = foodCount)]
    pub fn food_count(&self) -> u32 {
        self.world.food.len() as u32
    }

    #[wasm_bindgen(getter, js_name = newestGeneration)]
    pub fn newest_generation(&self) -> u32 {
        self.world.newest_generation()
    }

    #[wasm_bindgen(getter, js_name = elapsedSeconds)]
    pub fn elapsed_seconds(&self) -> f64 {
        self.world.time
    }

    #[wasm_bindgen(getter)]
    pub fn width(&self) -> f64 {
        self.world.config.width
    }

    #[wasm_bindgen(getter)]
    pub fn height(&self) -> f64 {
        self.world.config.height
    }

    #[wasm_bindgen(getter, js_name = foodRadius)]
    pub fn food_radius(&self) -> f64 {
        self.world.config.food_radius
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn new_simulation_matches_the_default_world() {
        let simulation = Simulation::new(48213);
        let config = WorldConfig::default();
        assert_eq!(simulation.seed(), 48213);
        assert_eq!(simulation.population() as usize, config.initial_creatures);
        assert_eq!(simulation.food_count() as usize, config.initial_food);
        assert_eq!(simulation.width(), config.width);
        assert_eq!(simulation.height(), config.height);
        assert_eq!(simulation.elapsed_seconds(), 0.0);
    }

    #[test]
    fn advance_runs_one_fixed_step_per_sixtieth_of_a_second() {
        let mut simulation = Simulation::new(1);
        assert_eq!(simulation.advance(0.1), 6);
        assert!((simulation.elapsed_seconds() - 0.1).abs() < 1e-9);
    }

    #[test]
    fn advance_carries_leftover_time_into_the_next_call() {
        let mut simulation = Simulation::new(1);
        assert_eq!(simulation.advance(STEP_SECONDS * 0.6), 0);
        assert_eq!(simulation.advance(STEP_SECONDS * 0.6), 1);
    }

    #[test]
    fn advance_caps_catch_up_after_a_long_pause() {
        let mut simulation = Simulation::new(1);
        assert_eq!(simulation.advance(60.0), MAX_STEPS_PER_ADVANCE);
        assert_eq!(simulation.advance(0.0), 0);
    }

    #[test]
    fn advance_ignores_negative_time() {
        let mut simulation = Simulation::new(1);
        assert_eq!(simulation.advance(-1.0), 0);
        assert_eq!(simulation.elapsed_seconds(), 0.0);
    }

    #[test]
    fn creature_data_has_one_row_per_creature_in_the_documented_order() {
        let simulation = Simulation::new(48213);
        let data = simulation.creature_data();
        assert_eq!(
            data.len(),
            simulation.population() as usize * CREATURE_STRIDE
        );

        let config = &simulation.world.config;
        let first = &simulation.world.creatures[0];
        assert_eq!(
            &data[..CREATURE_STRIDE],
            &[
                first.id as f64,
                first.x,
                first.y,
                first.heading,
                first.radius(config),
                first.sense_radius(config),
                first.genome.size,
                first.genome.speed,
            ]
        );
    }

    #[test]
    fn food_data_is_x_y_pairs() {
        let simulation = Simulation::new(48213);
        let data = simulation.food_data();
        assert_eq!(data.len(), simulation.food_count() as usize * 2);
        let first = simulation.world.food[0];
        assert_eq!(&data[..2], &[first.x, first.y]);
    }

    #[test]
    fn same_seed_gives_the_same_data_after_advancing() {
        let mut first = Simulation::new(48213);
        let mut second = Simulation::new(48213);
        for _ in 0..120 {
            first.advance(1.0 / 60.0);
            second.advance(1.0 / 60.0);
        }
        assert_eq!(first.creature_data(), second.creature_data());
        assert_eq!(first.food_data(), second.food_data());
    }

    #[test]
    fn history_data_has_one_row_per_sample_in_the_documented_order() {
        let mut simulation = Simulation::new(48213);
        simulation.advance(2.5);
        let data = simulation.history_data();
        let samples = simulation.world.history.samples();
        assert_eq!(samples.len(), 3);
        assert_eq!(data.len(), samples.len() * HISTORY_STRIDE);

        let last = samples[2];
        assert_eq!(
            &data[2 * HISTORY_STRIDE..],
            &[
                last.time,
                last.population,
                last.food,
                last.average_size,
                last.average_speed,
                last.average_sense,
            ]
        );
    }

    #[test]
    fn gene_histogram_counts_every_creature() {
        let simulation = Simulation::new(48213);
        let bins = simulation.gene_histogram(Gene::Speed, 20, 0.0, 4.0);
        assert_eq!(bins.len(), 20);
        assert_eq!(bins.iter().sum::<u32>(), simulation.population());
    }
}
