mod cli;

use std::process::ExitCode;

fn main() -> ExitCode {
    match cli::Args::parse().and_then(cli::run) {
        Ok(code) => code,
        Err(e) => {
            eprintln!("scrumia-spec: {e}");
            ExitCode::from(2)
        }
    }
}
