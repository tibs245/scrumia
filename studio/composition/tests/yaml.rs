#![allow(clippy::unwrap_used)] // 2026-12-30: a test that cannot go on fails here.

//! The two answers beside each file were written by `yq` 4 (`yq -o=json .`); PyYAML 6 gives the
//! first one as well.

use composition::yaml::read;
use serde_json::Value;

/// mechanism/directive-table.same-yaml-as-before
#[test]
fn every_value_is_the_one_yq_gives() {
    for (yaml, json) in
        [(include_str!("yaml/agreed.yaml"), include_str!("yaml/agreed.json")), (include_str!("yaml/yq.yaml"), include_str!("yaml/yq.json"))]
    {
        let expected: serde_json::Map<String, Value> = serde_json::from_str(json).unwrap();
        let read = read(yaml).unwrap();
        for (name, value) in &expected {
            assert_eq!(&read[name], value, "{name}");
        }
        assert_eq!(read.as_object().unwrap().len(), expected.len());
    }
}

/// mechanism/directive-table.same-yaml-as-before
#[test]
fn what_is_not_one_document_is_refused() {
    for text in ["a: [", "a: 1\n---\nb: 2\n", "a: b: c"] {
        assert!(read(text).is_err(), "{text}");
    }
    for nothing in ["", "# only a comment\n"] {
        assert_eq!(read(nothing).unwrap(), Value::Null, "{nothing:?}");
    }
}
