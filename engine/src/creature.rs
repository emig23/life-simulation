use crate::genome::Genome;
use crate::world::WorldConfig;

#[derive(Clone, Debug, PartialEq)]
pub struct Creature {
    pub id: u64,
    pub x: f64,
    pub y: f64,
    pub heading: f64,
    pub energy: f64,
    pub genome: Genome,
    pub generation: u32,
}

impl Creature {
    pub fn radius(&self, config: &WorldConfig) -> f64 {
        config.base_radius * self.genome.size
    }

    /// Bigger bodies take longer strides, so speed grows with the square root of size.
    pub fn speed(&self, config: &WorldConfig) -> f64 {
        config.base_speed * self.genome.speed * self.genome.size.sqrt()
    }

    /// Bigger bodies see farther, so sense range grows with size.
    pub fn sense_radius(&self, config: &WorldConfig) -> f64 {
        config.base_sense_radius * self.genome.sense * self.genome.size
    }

    /// Based on Primer's model: size³ × speed², plus sense.
    pub fn energy_cost_per_second(&self, config: &WorldConfig) -> f64 {
        let genome = self.genome;
        let trait_cost = genome.size.powi(3) * genome.speed.powi(2) + genome.sense;
        config.base_energy_cost + config.trait_energy_cost * trait_cost
    }

    pub fn is_alive(&self) -> bool {
        self.energy > 0.0
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn creature_with(genome: Genome) -> Creature {
        Creature {
            id: 0,
            x: 0.0,
            y: 0.0,
            heading: 0.0,
            energy: 10.0,
            genome,
            generation: 0,
        }
    }

    #[test]
    fn starting_creature_uses_the_base_values() {
        let config = WorldConfig::default();
        let creature = creature_with(Genome::starting());
        assert_eq!(creature.radius(&config), config.base_radius);
        assert_eq!(creature.speed(&config), config.base_speed);
        assert_eq!(creature.sense_radius(&config), config.base_sense_radius);
    }

    #[test]
    fn speed_and_sense_genes_scale_their_traits() {
        let config = WorldConfig::default();
        let creature = creature_with(Genome::new(1.0, 1.5, 0.5));
        assert_eq!(creature.speed(&config), config.base_speed * 1.5);
        assert_eq!(
            creature.sense_radius(&config),
            config.base_sense_radius * 0.5
        );
    }

    #[test]
    fn bigger_bodies_see_farther_and_take_longer_strides() {
        let config = WorldConfig::default();
        let creature = creature_with(Genome::new(4.0, 1.0, 1.0));
        assert_eq!(creature.radius(&config), config.base_radius * 4.0);
        assert_eq!(creature.speed(&config), config.base_speed * 2.0);
        assert_eq!(
            creature.sense_radius(&config),
            config.base_sense_radius * 4.0
        );
    }

    #[test]
    fn starting_creature_pays_base_cost_plus_two_trait_units() {
        let config = WorldConfig::default();
        let creature = creature_with(Genome::starting());
        let expected = config.base_energy_cost + config.trait_energy_cost * 2.0;
        assert_eq!(creature.energy_cost_per_second(&config), expected);
    }

    #[test]
    fn size_costs_more_than_speed_which_costs_more_than_sense() {
        let config = WorldConfig::default();
        let cost = |genome| creature_with(genome).energy_cost_per_second(&config);
        let bigger = cost(Genome::new(1.5, 1.0, 1.0));
        let faster = cost(Genome::new(1.0, 1.5, 1.0));
        let sharper = cost(Genome::new(1.0, 1.0, 1.5));
        assert!(bigger > faster);
        assert!(faster > sharper);
        assert!(sharper > cost(Genome::starting()));
    }

    #[test]
    fn creature_is_alive_only_with_positive_energy() {
        let mut creature = creature_with(Genome::starting());
        assert!(creature.is_alive());
        creature.energy = 0.0;
        assert!(!creature.is_alive());
    }
}
