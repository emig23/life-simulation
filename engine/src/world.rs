use std::f64::consts::{PI, TAU};

use crate::creature::Creature;
use crate::genome::Genome;
use crate::rng::Rng;

/// Every tunable number in the simulation. Phase 3 sliders will change these.
#[derive(Clone, Debug, PartialEq)]
pub struct WorldConfig {
    pub width: f64,
    pub height: f64,
    pub initial_creatures: usize,
    pub initial_food: usize,
    pub max_food: usize,
    pub food_spawn_per_second: f64,
    pub food_energy: f64,
    pub food_radius: f64,
    pub starting_energy: f64,
    pub base_radius: f64,
    pub base_speed: f64,
    pub base_sense_radius: f64,
    pub base_energy_cost: f64,
    pub trait_energy_cost: f64,
    pub wander_turn_rate: f64,
}

impl Default for WorldConfig {
    fn default() -> Self {
        Self {
            width: 1000.0,
            height: 600.0,
            initial_creatures: 40,
            initial_food: 80,
            max_food: 150,
            food_spawn_per_second: 10.0,
            food_energy: 40.0,
            food_radius: 2.5,
            starting_energy: 60.0,
            base_radius: 6.0,
            base_speed: 60.0,
            base_sense_radius: 60.0,
            base_energy_cost: 2.0,
            trait_energy_cost: 4.0,
            wander_turn_rate: 2.0,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Food {
    pub x: f64,
    pub y: f64,
}

pub struct World {
    pub config: WorldConfig,
    pub creatures: Vec<Creature>,
    pub food: Vec<Food>,
    pub time: f64,
    rng: Rng,
    next_creature_id: u64,
    food_spawn_progress: f64,
}

impl World {
    pub fn new(config: WorldConfig, seed: u64) -> Self {
        let mut world = Self {
            config,
            creatures: Vec::new(),
            food: Vec::new(),
            time: 0.0,
            rng: Rng::new(seed),
            next_creature_id: 0,
            food_spawn_progress: 0.0,
        };
        for _ in 0..world.config.initial_creatures {
            world.spawn_creature(Genome::starting());
        }
        for _ in 0..world.config.initial_food {
            world.spawn_food();
        }
        world
    }

    /// Advances the simulation by `dt` seconds.
    pub fn step(&mut self, dt: f64) {
        self.spawn_food_over_time(dt);

        for creature in &mut self.creatures {
            steer(creature, &self.food, &self.config, &mut self.rng, dt);
            move_inside_bounds(creature, &self.config, dt);
            eat_touching_food(creature, &mut self.food, &self.config);
            creature.energy -= creature.energy_cost_per_second(&self.config) * dt;
        }

        self.creatures.retain(Creature::is_alive);
        self.time += dt;
    }

    fn spawn_creature(&mut self, genome: Genome) {
        let radius = self.config.base_radius * genome.size;
        let creature = Creature {
            id: self.next_creature_id,
            x: self.rng.range(radius, self.config.width - radius),
            y: self.rng.range(radius, self.config.height - radius),
            heading: self.rng.range(0.0, TAU),
            energy: self.config.starting_energy,
            genome,
        };
        self.next_creature_id += 1;
        self.creatures.push(creature);
    }

    fn spawn_food(&mut self) {
        let margin = self.config.food_radius;
        let food = Food {
            x: self.rng.range(margin, self.config.width - margin),
            y: self.rng.range(margin, self.config.height - margin),
        };
        self.food.push(food);
    }

    fn spawn_food_over_time(&mut self, dt: f64) {
        self.food_spawn_progress += self.config.food_spawn_per_second * dt;
        while self.food_spawn_progress >= 1.0 {
            self.food_spawn_progress -= 1.0;
            if self.food.len() < self.config.max_food {
                self.spawn_food();
            }
        }
    }
}

/// Heads for the nearest visible food, or wanders when none is in sense range.
fn steer(creature: &mut Creature, food: &[Food], config: &WorldConfig, rng: &mut Rng, dt: f64) {
    let sense_radius = creature.sense_radius(config);
    match nearest_food_within(creature.x, creature.y, sense_radius, food) {
        Some(target) => {
            creature.heading = (target.y - creature.y).atan2(target.x - creature.x);
        }
        None => {
            // Scaled by the square root of dt so wandering looks the same at any step size.
            creature.heading += rng.normal(0.0, config.wander_turn_rate * dt.sqrt());
        }
    }
}

fn nearest_food_within(x: f64, y: f64, range: f64, food: &[Food]) -> Option<Food> {
    food.iter()
        .map(|item| (*item, distance_squared(x, y, item.x, item.y)))
        .filter(|(_, distance)| *distance <= range * range)
        .min_by(|first, second| first.1.total_cmp(&second.1))
        .map(|(item, _)| item)
}

/// Moves the creature forward and bounces it off the walls.
fn move_inside_bounds(creature: &mut Creature, config: &WorldConfig, dt: f64) {
    let radius = creature.radius(config);
    let distance = creature.speed(config) * dt;
    creature.x += creature.heading.cos() * distance;
    creature.y += creature.heading.sin() * distance;

    if creature.x < radius {
        creature.x = radius;
        creature.heading = PI - creature.heading;
    } else if creature.x > config.width - radius {
        creature.x = config.width - radius;
        creature.heading = PI - creature.heading;
    }

    if creature.y < radius {
        creature.y = radius;
        creature.heading = -creature.heading;
    } else if creature.y > config.height - radius {
        creature.y = config.height - radius;
        creature.heading = -creature.heading;
    }
}

fn eat_touching_food(creature: &mut Creature, food: &mut Vec<Food>, config: &WorldConfig) {
    let reach = creature.radius(config) + config.food_radius;
    food.retain(|item| {
        let touching = distance_squared(creature.x, creature.y, item.x, item.y) <= reach * reach;
        if touching {
            creature.energy += config.food_energy;
        }
        !touching
    });
}

fn distance_squared(x1: f64, y1: f64, x2: f64, y2: f64) -> f64 {
    (x2 - x1).powi(2) + (y2 - y1).powi(2)
}

#[cfg(test)]
mod tests {
    use super::*;

    const STEP: f64 = 1.0 / 60.0;

    fn empty_world() -> World {
        let config = WorldConfig {
            initial_creatures: 0,
            initial_food: 0,
            food_spawn_per_second: 0.0,
            ..WorldConfig::default()
        };
        World::new(config, 1)
    }

    fn place_creature(world: &mut World, x: f64, y: f64, heading: f64) {
        world.creatures.push(Creature {
            id: 0,
            x,
            y,
            heading,
            energy: 50.0,
            genome: Genome::starting(),
        });
    }

    #[test]
    fn new_world_spawns_configured_creatures_and_food() {
        let config = WorldConfig::default();
        let world = World::new(config.clone(), 48213);
        assert_eq!(world.creatures.len(), config.initial_creatures);
        assert_eq!(world.food.len(), config.initial_food);
    }

    #[test]
    fn same_seed_gives_identical_worlds_after_many_steps() {
        let mut first = World::new(WorldConfig::default(), 48213);
        let mut second = World::new(WorldConfig::default(), 48213);
        for _ in 0..600 {
            first.step(STEP);
            second.step(STEP);
        }
        assert_eq!(first.creatures, second.creatures);
        assert_eq!(first.food, second.food);
    }

    #[test]
    fn different_seeds_give_different_worlds() {
        let first = World::new(WorldConfig::default(), 1);
        let second = World::new(WorldConfig::default(), 2);
        assert_ne!(first.creatures, second.creatures);
    }

    #[test]
    fn creature_turns_toward_food_within_sense_range() {
        let mut world = empty_world();
        place_creature(&mut world, 100.0, 100.0, PI);
        world.food.push(Food { x: 140.0, y: 100.0 });
        world.step(STEP);
        assert_eq!(world.creatures[0].heading, 0.0);
        assert!(world.creatures[0].x > 100.0);
    }

    #[test]
    fn nearest_food_ignores_food_outside_range() {
        let food = [Food { x: 200.0, y: 0.0 }];
        assert_eq!(nearest_food_within(0.0, 0.0, 60.0, &food), None);
    }

    #[test]
    fn nearest_food_picks_the_closest_one() {
        let food = [Food { x: 50.0, y: 0.0 }, Food { x: 20.0, y: 0.0 }];
        assert_eq!(
            nearest_food_within(0.0, 0.0, 60.0, &food),
            Some(Food { x: 20.0, y: 0.0 })
        );
    }

    #[test]
    fn creature_eats_touching_food_and_gains_energy() {
        let mut world = empty_world();
        place_creature(&mut world, 100.0, 100.0, 0.0);
        world.food.push(Food { x: 105.0, y: 100.0 });
        let cost = world.creatures[0].energy_cost_per_second(&world.config) * STEP;
        world.step(STEP);
        assert!(world.food.is_empty());
        let expected = 50.0 + world.config.food_energy - cost;
        assert!((world.creatures[0].energy - expected).abs() < 1e-9);
    }

    #[test]
    fn creature_spends_energy_over_time() {
        let mut world = empty_world();
        place_creature(&mut world, 500.0, 300.0, 0.0);
        let cost_per_second = world.creatures[0].energy_cost_per_second(&world.config);
        for _ in 0..60 {
            world.step(STEP);
        }
        let expected = 50.0 - cost_per_second;
        assert!((world.creatures[0].energy - expected).abs() < 1e-9);
    }

    #[test]
    fn creature_dies_when_energy_runs_out() {
        let mut world = empty_world();
        place_creature(&mut world, 500.0, 300.0, 0.0);
        let seconds_to_starve = 50.0 / world.creatures[0].energy_cost_per_second(&world.config);
        let steps = (seconds_to_starve / STEP).ceil() as usize + 1;
        for _ in 0..steps {
            world.step(STEP);
        }
        assert!(world.creatures.is_empty());
    }

    #[test]
    fn creatures_stay_inside_the_world() {
        let config = WorldConfig {
            starting_energy: 10_000.0,
            ..WorldConfig::default()
        };
        let mut world = World::new(config, 7);
        for _ in 0..3000 {
            world.step(STEP);
            for creature in &world.creatures {
                let radius = creature.radius(&world.config);
                assert!(creature.x >= radius && creature.x <= world.config.width - radius);
                assert!(creature.y >= radius && creature.y <= world.config.height - radius);
            }
        }
    }

    #[test]
    fn food_spawns_over_time_up_to_the_maximum() {
        let config = WorldConfig {
            initial_creatures: 0,
            initial_food: 0,
            food_spawn_per_second: 10.0,
            ..WorldConfig::default()
        };
        let mut world = World::new(config, 1);
        for _ in 0..60 {
            world.step(STEP);
        }
        // Adding 1/60 sixty times lands just under 1.0, so the tenth seed may arrive one step later.
        assert!((9..=10).contains(&world.food.len()));
        for _ in 0..60 * 60 {
            world.step(STEP);
        }
        assert_eq!(world.food.len(), world.config.max_food);
    }
}