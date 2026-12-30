//! The board that goes to the session and back. Both contracts compile this file.

super::record! {
    /// Four reactions everyone shares: love, fire, clap and wow.
    pub struct Board {
        pub love: u64,
        pub fire: u64,
        pub clap: u64,
        pub wow: u64,
    }
}

impl Board {
    pub fn new() -> Self {
        Self { love: 0, fire: 0, clap: 0, wow: 0 }
    }

    /// Adds one to a reaction. 0 love, 1 fire, 2 clap, 3 wow.
    pub fn react(&mut self, kind: u32) -> bool {
        let slot = match kind {
            0 => &mut self.love,
            1 => &mut self.fire,
            2 => &mut self.clap,
            3 => &mut self.wow,
            _ => return false,
        };
        *slot = slot.saturating_add(1);
        true
    }

    pub fn total(&self) -> u64 {
        self.love + self.fire + self.clap + self.wow
    }

    /// True if no reaction is lower than in `old`.
    pub fn keeps(&self, old: &Board) -> bool {
        self.love >= old.love && self.fire >= old.fire && self.clap >= old.clap && self.wow >= old.wow
    }
}
