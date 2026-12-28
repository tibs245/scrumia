# Call logging and observability go through `CallLogging` and a stated tracer

*Refusal.* A `println` of the request, a `System.out` inside a handler, or a
hand-rolled `MDC.put` that nobody clears.

## What is refused

```kotlin
// ❌ a println that no log level turns off, no structure parses, no MDC carries
get("/orders") {
    println("GET /orders from ${call.request.origin.remoteHost}")
    call.respond(orderService.all())
}
```

Equally refused: a `CallLogging` installed without a filter that decides which
paths are logged and at which level, and an MDC started by the application that
is closed nowhere — the next request inherits the previous caller's principal.

Refused too, on the server and on the client: a name, an e-mail, a token or a
body in a log. The usual ways in are `LogLevel.BODY` or `LogLevel.ALL` left on in
production, headers logged with `Authorization` in clear, and a query string
copied with its values.

## What is written instead

The plugin is installed with a filter, the MDC is filled in a way that clears on
response, and any external tracing has a stated home:

```kotlin
install(CallLogging) {
    level = LogLevel.INFO
    filter { call -> call.request.path().startsWith("/api/") }
    format { call ->
        val status = call.response.status()
        val ms = call.handledDurationMillis()
        "${call.request.httpMethod.value} ${call.request.path()} -> $status in ${ms}ms"
    }
    // MDC populated by the plugin is cleared when the call completes, automatically.
}

install(OpenTelemetry) {
    setTracer(OpenTelemetryTracerAdapter(tracer, TextMapPropagator))
}
```

On the client, the header that opens the account is hidden where the plugin is
installed:

```kotlin
install(Logging) {
    level = LogLevel.HEADERS
    sanitizeHeader { header -> header == HttpHeaders.Authorization }
}
```

To tell callers apart, log an identifier that means nothing outside the
application, never a name or an e-mail.

What the tracer sends on to is a deployment question (collector, sampling, OTLP
versus Jaeger); this module's rule is the boundary — Ktor hands the call to the
adapter it is given and does not invent one.

## Why

A print is unconfigurable, unstructured, and bypasses the project's logging
back-end. A `CallLogging` without a filter logs the health-check probe at INFO,
fills the disk on a load test, and drowns the one line a reader would have
acted on. An MDC left open is the bug where a slow request on thread A sees the
user id of the last request that ran on thread B — and no test fires by default.

Logs are copied, kept for months and read by more people than the database is: a
token in one is a key left on a table.

## Sources complémentaires

- `https://ktor.io/docs/client-logging.html` — `Logging`, its levels, `sanitizeHeader`. Version pin: **Ktor 3.x**.
- `https://ktor.io/docs/server-call-logging.html` — `CallLogging`, filters, MDC, format. Version pin: **Ktor 3.x**.
- `https://ktor.io/docs/server-opentelemetry.html` — the OpenTelemetry plugin, tracer adapter. Version pin: **Ktor 3.x**.
