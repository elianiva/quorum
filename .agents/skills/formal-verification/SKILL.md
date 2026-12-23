---
name: formal-verification
description: 'Model-check a design with Blood''s `verify` package: write a small model of the code, check every reachable state, check that the rules are inductive over a bounded domain, check recorded runs of the real code against the model, and report any counterexample in the code''s own words. Use for races, retries, timeouts, locks, leases, queues, state machines, graph rules such as which Nodes may link, distributed protocols, or when asked to "model-check this", "prove this invariant", or "can these steps happen in a bad order?".'
---

# Formal verification with Blood

A test checks the cases someone thought to write. A model checker checks every order of steps in a small model of the design. Use it when the question is "can these events happen in an order that breaks a promise?" and the answer depends on interleavings or combinations that tests rarely reach.

A model is a hand copy of the code, so a pass covers the model at the bounds you checked. Two things narrow that gap: a bounded induction check covers every state of a size, reachable or not, and a trace check confirms that a recorded run of the real code is a run the model allows. Blood has no proof for every size. Call a bounded check bounded.

## The tool

The models are a Blood package, `packages/verification`. `scripts/install-blood.sh` installs the pinned compiler in `~/.blood/bin`. Run `blood guide` and `blood guide testing` once per task: they are the reference for the language and for `verify`.

```sh
pnpm verify                                          # every model
cd packages/verification
blood test --release -k charge                       # the tests whose name has this text
blood check                                          # types and ownership only
```

Each model is `NAME.blood`, with its tests in `NAME_tests.blood`:

- `Rules` holds the constants and one flag per guard. The defaults are the code. A bug model is `Rules { some_guard: false }`.
- `verify.Model` gives the initial states, the actions, the step, and the invariants (`models.breaks` names each one).
- `models.StepRules` holds a rule about one step, which an invariant cannot see.
- `verify.Temporal` holds the predicates and the fairness laws of a liveness check. Give two laws different `law_bit`s.
- `models.Inductive` holds the invariants of a bounded induction check.
- `models.Traced` names the actions and the fields a recorded run logs.

`rules.blood` and `trace.blood` are this repo's own code on top of `verify`: the step rules, the induction check, and the trace check.

## How to do it

1. **Pick the promise.** One sentence the code is supposed to keep, where a break harms users: "a card is charged at most once", "a call graph has no loop". Read the code first and take the promise from it; ask the user only what you cannot see.
2. **Model the steps, not the code.** One field per piece of state that matters, one action per step that can interleave with others. What the model treats as one step must be one indivisible step in the code: a read followed by a write is two actions unless a lock or transaction makes it one. Include the failures: lost messages, timeouts, crashes, retries. Use the code's names, and put a comment on each action naming the function it stands for.
3. **Bound it.** Constants in `Rules` keep it finite (2 or 3 workers, 3 retries). Most design bugs show up at these sizes.
4. **State the properties.** Check the range of each field, which catches modelling mistakes. Then the promise as an invariant ("never bad"), a step property ("every step keeps this"), or a temporal property ("eventually good", which needs fairness).
5. **Run it and read the result.** On a violation, retell the shortest behavior as a short story in the code's words. Then decide: is this a real bug, or did the model allow a step the code cannot take? Replay it against the real code before changing either.
6. **See it fail.** A check that has never failed proves nothing. Give each guard a flag, and commit a test that turns it off and asserts the name of the rule that breaks, so `blood test` fails if the rule stops catching the break. Assert the exact state count of the code's model too: a model that lost a step still passes its rules.
7. **Check induction when the bound matters.** `models.broken_induction` takes every state of a bounded domain and checks that each action keeps the inductive invariants. A failure names the step. Decide whether its first state is reachable: reachable is a bug, unreachable means the inductive invariant needs strengthening. State the bound in the test's name.
8. **Tie it to the code.** Record runs of the real code, ideally from a test that drives it through many random moves, and check them with `traceRefusal`. A step the code takes but does not log has `hidden: true` in its label.
9. **Report honestly.** Say what was checked or proved, at which bounds, under which assumptions, and what the model leaves out.

Do not weaken a property or the model to get a pass, and do not change product code unless asked: a counterexample on the current code is a finding to report. Until the code is fixed, keep the finding as a test named after it that asserts the violation.

## Worked example

[`charge.blood`](../../../packages/verification/charge.blood) models a client that retries a card charge when the reply is lost. The promise is `charged_at_most_once`, and the client must learn of the charge while sending, handling, and receiving are weakly fair. The flag `idempotent` says whether the server remembers the request key. [`charge_tests.blood`](../../../packages/verification/charge_tests.blood) checks 29 states, the bug model, the liveness property with and without a working server, and two recorded runs.

`Rules { idempotent: false }` breaks the rule in this run, which reads: the client sends, times out and sends again; the server handles both requests and charges twice.

```
Send     sent 1, in_flight 1
Send     sent 2, in_flight 2
Handle   charges 1
Handle   charges 2
```

## Check the real code against the model

Log one line per step of the model, where the step takes effect in the code, with the model's action name, its arguments, and the fields the code can see after the step. The first line is the initial state, and a line without an action is any step or none:

```json
{"state":{"sent":0,"charges":0,"confirmed":false}}
{"action":"send","state":{"sent":1}}
{"action":"send","state":{"sent":2}}
{"action":"handle","state":{"charges":1}}
{"action":"handle","state":{"charges":2}}
```

`traceRefusal(model, lines)` from `@quorum/verification` checks such a run in a Vitest test. It returns null, or the first line that no run of the model explains:

```
line 5 matches no step of the model: {"action":"handle","state":{"charges":2}}
  from {"sent":2,"charges":1,"confirmed":false}
```

The model says the second `handle` leaves `charges` at 1, and the code made it 2. Here the code is wrong. Register a new model in `abi.blood`, and rebuild the checker with `pnpm --filter @quorum/verification trace`; `pnpm test` rebuilds it first.

- On a mismatch, decide against the code which side is wrong, as with a counterexample. Prefer fixing the logging to loosening the check.
- Log steps in the order they happened. Log a step while the code still holds what makes it atomic.
- A move the code refused is not a step, and neither is an accepted move that changed nothing the trace observes.
- Log the fields the promise is about. A field the code computes on each read, rather than stores, is usually not state.
- A pass covers the runs recorded, on the fields logged. It is a test, not a proof: keep it in CI next to the model check.

## Leaving it for the next change

If the check should outlive this task, commit the model in `packages/verification` and record in its header: which files and functions each action stands for, the bounds, and what the model leaves out. Name the commit at which the model was last confirmed against the code where the repo keeps that (for the Simulation, the `verify-simulation` skill).
