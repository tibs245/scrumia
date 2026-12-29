use std::process::ExitCode;

fn main() -> ExitCode {
    scrumia_spec::cli::answer(std::env::args().skip(1))
}
