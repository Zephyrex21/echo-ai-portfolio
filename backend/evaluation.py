import math, re, time
from collections import deque
from statistics import median
from threading import Lock

samples = deque(maxlen=100)
lock = Lock()


def record(t):
    with lock:
        samples.append(
            (
                t["engine"],
                t["elapsedMs"],
                t["sources"],
                t.get("usage", {}),
                t["fallback"],
            )
        )


def latency(times):
    return {
        "median": round(median(times), 2),
        "p95": round(sorted(times)[math.ceil(0.95 * len(times)) - 1], 2),
    }


def observed():
    with lock:
        data = list(samples)
    result = []
    for name in sorted({row[0] for row in data}):
        group = [x for x in data if x[0] == name]
        usage = [
            u
            for _, _, _, u, _ in group
            if "prompt_tokens" in u and "completion_tokens" in u
        ]
        result.append(
            dict(
                engine=name,
                count=len(group),
                linked=sum(s > 0 for _, _, s, _, _ in group),
                reported=len(usage),
                inputs=sum(u["prompt_tokens"] for u in usage),
                outputs=sum(u["completion_tokens"] for u in usage),
                fallbacks=sum(f for *_, f in group),
                **latency([x[1] for x in group]),
            )
        )
    return result


def run(cases, records, lookup, refs):
    def words(s):
        return set(re.findall(r"\w+", s.lower()))

    corpus = {r.id: words(" ".join([r.name, r.value, *r.skills])) for r in records}
    rows = []
    times = []
    for q, expected in cases:
        w = words(q)
        scores = {k: len(v & w) / len(v | w) for k, v in corpus.items()}
        best = max(scores, key=scores.get)
        start = time.perf_counter()
        found = lookup(q)
        times.append((time.perf_counter() - start) * 1000)
        rows.append(
            dict(
                question=q,
                expected=expected,
                actual=found[0].id if found else None,
                baseline=best if scores[best] else None,
                linked=bool(found and refs(found[:1])),
            )
        )
    return dict(rows=rows, at=int(time.time() * 1000), **latency(times))
