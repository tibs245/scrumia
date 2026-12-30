//! What a project is made of: the modules it declares, the rules they bring to a register, and
//! the settings each reads through every layer.
//!
//! [`Place`] says where to look, [`Configuration`] what the project wrote, and [`Composition`]
//! what that comes to on this machine. They answer with data; [`report`] writes it for whoever
//! reads a terminal.
//!
//! ```no_run
//! use composition::{Composition, Configuration, Place};
//! # fn main() -> Result<(), composition::Unreadable> {
//! let place = Place::of(std::path::Path::new("/a/project"));
//! // The settings alone need no module to be found.
//! let settings = Configuration::read(&place)?.settings("tibs245/scrumia:scrumia-teams", "", &[])?;
//! let composition = Composition::read(&place)?;
//! let rules = composition.rules("implement", "studio");
//! # Ok(()) }
//! ```

mod binding;
mod composition;
mod configuration;
mod found;
mod installed;
mod json;
mod market;
mod place;
mod program;
pub mod report;
mod rules;
mod settings;
mod unread;
mod version;
pub mod yaml;

pub use binding::{Binding, Root, State};
pub use composition::Composition;
pub use configuration::{App, Configuration, Declaration, Shape, Unreadable};
pub use found::{own, signed, Location, Module};
pub use place::Place;
pub use program::{all_on_path, on_path, runs};
pub use rules::{Register, Rule};
pub use settings::{Nest, Resolved};
pub use unread::{accept, today, Moved, Refused, Unread};
