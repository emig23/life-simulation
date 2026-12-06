/// How often a sample is taken at the start of a run.
pub const SAMPLE_INTERVAL_SECONDS: f64 = 1.0;

/// Most samples kept at once. When full, every other sample is dropped and sampling slows down,
/// so the history always covers the whole run with bounded memory. Must be even.
pub const HISTORY_CAPACITY: usize = 600;

/// Numbers per sample in `historyData`, in this order:
/// time, population, food, average size, average speed, average sense.
pub const HISTORY_STRIDE: usize = 6;

/// One snapshot of the world. Averages are NaN when no creatures are alive.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sample {
    pub time: f64,
    pub population: f64,
    pub food: f64,
    pub average_size: f64,
    pub average_speed: f64,
    pub average_sense: f64,
}

pub struct History {
    samples: Vec<Sample>,
    capacity: usize,
    interval: f64,
    next_sample_time: f64,
}

impl History {
    pub fn new(capacity: usize, interval: f64) -> Self {
        Self {
            samples: Vec::with_capacity(capacity),
            capacity,
            interval,
            next_sample_time: 0.0,
        }
    }

    /// True once the world has reached the next sample time.
    pub fn is_due(&self, time: f64) -> bool {
        // The small allowance stops floating-point rounding from skipping a sample.
        time + 1e-9 >= self.next_sample_time
    }

    pub fn record(&mut self, sample: Sample) {
        self.samples.push(sample);
        self.next_sample_time += self.interval;

        if self.samples.len() >= self.capacity {
            let mut index = 0;
            self.samples.retain(|_| {
                let keep = index % 2 == 0;
                index += 1;
                keep
            });
            self.interval *= 2.0;
        }
    }

    pub fn samples(&self) -> &[Sample] {
        &self.samples
    }

    pub fn interval(&self) -> f64 {
        self.interval
    }
}

impl Default for History {
    fn default() -> Self {
        Self::new(HISTORY_CAPACITY, SAMPLE_INTERVAL_SECONDS)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_at(time: f64) -> Sample {
        Sample {
            time,
            population: 1.0,
            food: 1.0,
            average_size: 1.0,
            average_speed: 1.0,
            average_sense: 1.0,
        }
    }

    #[test]
    fn first_sample_is_due_immediately() {
        let history = History::new(10, 1.0);
        assert!(history.is_due(0.0));
    }

    #[test]
    fn next_sample_is_due_one_interval_later() {
        let mut history = History::new(10, 1.0);
        history.record(sample_at(0.0));
        assert!(!history.is_due(0.5));
        assert!(history.is_due(1.0));
    }

    #[test]
    fn full_history_keeps_every_other_sample_and_slows_down() {
        let mut history = History::new(10, 1.0);
        for second in 0..10 {
            history.record(sample_at(second as f64));
        }

        let times: Vec<f64> = history.samples().iter().map(|sample| sample.time).collect();
        assert_eq!(times, vec![0.0, 2.0, 4.0, 6.0, 8.0]);
        assert_eq!(history.interval(), 2.0);
        assert!(history.is_due(10.0));
        history.record(sample_at(10.0));
        assert!(!history.is_due(11.0));
        assert!(history.is_due(12.0));
    }

    #[test]
    fn history_never_grows_past_its_capacity() {
        let mut history = History::new(10, 1.0);
        let mut time = 0.0;
        for _ in 0..10_000 {
            if history.is_due(time) {
                history.record(sample_at(time));
            }
            assert!(history.samples().len() < 10);
            time += 0.25;
        }
        assert_eq!(history.samples()[0].time, 0.0);
    }
}
