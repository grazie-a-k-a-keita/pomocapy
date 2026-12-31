use std::time::{Duration, Instant};

use serde::Serialize;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Phase {
    Work,
    Break,
}

impl Phase {
    fn duration(self) -> Duration {
        match self {
            Phase::Work => Duration::from_secs(25 * 60),
            Phase::Break => Duration::from_secs(5 * 60),
        }
    }

    fn next(self) -> Self {
        match self {
            Phase::Work => Phase::Break,
            Phase::Break => Phase::Work,
        }
    }
}

// On macOS, Instant stops while the Mac sleeps. The timer should stop too,
// so this uses Instant rather than SystemTime.
#[derive(Debug, Clone, Copy)]
enum Clock {
    Paused { remaining: Duration },
    Running { ends_at: Instant },
}

#[derive(Debug, Clone, Copy)]
pub struct Timer {
    phase: Phase,
    clock: Clock,
}

impl Timer {
    pub fn new() -> Self {
        let phase = Phase::Work;
        Self {
            phase,
            clock: Clock::Paused {
                remaining: phase.duration(),
            },
        }
    }

    pub fn toggle(&mut self, now: Instant) {
        self.clock = match self.clock {
            Clock::Paused { remaining } => Clock::Running {
                ends_at: now + remaining,
            },
            Clock::Running { .. } => Clock::Paused {
                remaining: self.remaining(now),
            },
        };
    }

    pub fn restart(&mut self) {
        *self = Self::new();
    }

    /// Moves to the next phase if the running one has ended, and returns whether it did.
    pub fn tick(&mut self, now: Instant) -> bool {
        let Clock::Running { ends_at } = self.clock else {
            return false;
        };
        if now < ends_at {
            return false;
        }
        self.phase = self.phase.next();
        // Counting from `now` would add up the delay of every late call.
        self.clock = Clock::Running {
            ends_at: ends_at + self.phase.duration(),
        };
        true
    }

    pub fn phase(&self) -> Phase {
        self.phase
    }

    pub fn remaining(&self, now: Instant) -> Duration {
        match self.clock {
            Clock::Paused { remaining } => remaining,
            Clock::Running { ends_at } => ends_at.saturating_duration_since(now),
        }
    }

    /// The share of time left. Uses whole seconds like the display, so it changes once a second.
    pub fn remaining_ratio(&self, now: Instant) -> f64 {
        round_up_to_seconds(self.remaining(now)) as f64 / self.phase.duration().as_secs() as f64
    }

    pub fn elapsed(&self, now: Instant) -> Duration {
        self.phase.duration().saturating_sub(self.remaining(now))
    }
}

/// Makes a fresh start show 25:00, and 00:00 appear only at the end.
fn round_up_to_seconds(duration: Duration) -> u64 {
    duration.as_secs() + u64::from(duration.subsec_nanos() > 0)
}

pub fn format_remaining(remaining: Duration) -> String {
    let seconds = round_up_to_seconds(remaining);
    format!("{:02}:{:02}", seconds / 60, seconds % 60)
}

#[cfg(test)]
mod tests {
    use super::*;

    const WORK: Duration = Duration::from_secs(1500);
    const BREAK: Duration = Duration::from_secs(300);

    fn secs(seconds: u64) -> Duration {
        Duration::from_secs(seconds)
    }

    fn started_at(now: Instant) -> Timer {
        let mut timer = Timer::new();
        timer.toggle(now);
        timer
    }

    #[test]
    fn waits_at_the_start_of_work() {
        let start = Instant::now();
        let mut timer = Timer::new();

        assert!(!timer.tick(start + WORK * 2));
        assert_eq!(timer.phase(), Phase::Work);
        assert_eq!(timer.remaining(start + WORK * 2), WORK);
        assert_eq!(timer.elapsed(start + WORK * 2), Duration::ZERO);
    }

    #[test]
    fn counts_down_while_running() {
        let start = Instant::now();
        let timer = started_at(start);

        assert_eq!(timer.remaining(start + secs(10)), secs(1490));
        assert_eq!(timer.elapsed(start + secs(10)), secs(10));
    }

    #[test]
    fn resumes_from_the_time_left_at_pause() {
        let start = Instant::now();
        let mut timer = started_at(start);

        timer.toggle(start + secs(10));
        assert_eq!(timer.remaining(start + secs(3600)), secs(1490));
        assert_eq!(timer.elapsed(start + secs(3600)), secs(10));

        timer.toggle(start + secs(3600));
        assert_eq!(timer.remaining(start + secs(3605)), secs(1485));
    }

    #[test]
    fn does_not_switch_while_paused() {
        let start = Instant::now();
        let mut timer = started_at(start);
        timer.toggle(start + secs(10));

        assert!(!timer.tick(start + WORK * 2));
        assert_eq!(timer.phase(), Phase::Work);

        timer.toggle(start + WORK * 2);
        assert!(timer.tick(start + WORK * 2 + secs(1490)));
        assert_eq!(timer.phase(), Phase::Break);
    }

    #[test]
    fn alternates_between_work_and_break() {
        let start = Instant::now();
        let mut timer = started_at(start);

        assert!(!timer.tick(start + WORK - secs(1)));
        assert!(timer.tick(start + WORK));
        assert_eq!(timer.phase(), Phase::Break);
        assert_eq!(timer.remaining(start + WORK), BREAK);

        assert!(!timer.tick(start + WORK + BREAK - secs(1)));
        assert!(timer.tick(start + WORK + BREAK));
        assert_eq!(timer.phase(), Phase::Work);
        assert_eq!(timer.remaining(start + WORK + BREAK), WORK);
    }

    #[test]
    fn late_ticks_do_not_accumulate() {
        let start = Instant::now();
        let mut timer = started_at(start);

        let late = start + WORK + secs(2);
        assert!(timer.tick(late));
        assert_eq!(timer.phase(), Phase::Break);
        assert_eq!(timer.remaining(late), secs(298));

        let late = start + WORK + BREAK + secs(3);
        assert!(timer.tick(late));
        assert_eq!(timer.phase(), Phase::Work);
        assert_eq!(timer.remaining(late), secs(1497));
    }

    #[test]
    fn restart_during_a_break_waits_at_the_start_of_work() {
        let start = Instant::now();
        let mut timer = started_at(start);
        timer.tick(start + WORK);
        assert_eq!(timer.phase(), Phase::Break);

        timer.restart();

        assert_eq!(timer.phase(), Phase::Work);
        assert_eq!(timer.remaining(start + WORK * 2), WORK);
    }

    #[test]
    fn remaining_ratio_goes_from_one_to_zero_in_whole_seconds() {
        let start = Instant::now();
        let timer = started_at(start);

        assert_eq!(timer.remaining_ratio(start), 1.0);
        assert_eq!(timer.remaining_ratio(start + secs(750)), 0.5);
        assert_eq!(
            timer.remaining_ratio(start + secs(750) - Duration::from_millis(1)),
            751.0 / 1500.0
        );
        assert_eq!(timer.remaining_ratio(start + WORK), 0.0);
    }

    #[test]
    fn displayed_seconds_round_up() {
        assert_eq!(format_remaining(WORK), "25:00");
        assert_eq!(format_remaining(WORK - Duration::from_nanos(1)), "25:00");
        assert_eq!(format_remaining(secs(1499)), "24:59");
        assert_eq!(format_remaining(Duration::from_nanos(1)), "00:01");
        assert_eq!(format_remaining(Duration::ZERO), "00:00");
    }
}
