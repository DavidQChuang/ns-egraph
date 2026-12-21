# Why did order R-218 get two receipts?

Open [the interactive example](index.html) in a browser. It replays a fictional
investigation offline. Select a question on the graph or board to open its issue.
Choose **Commands** to see the graph operations for a step, or **View handoff**
on an issue to inspect the JSON another agent would receive.

## Investigation graph

The worker timed out on attempt A1 and retried as A2. Did the first attempt
already deliver a receipt? Trace follows both request IDs into the delivery log
and finds two mail IDs. Both observations support the proposed answer.

![Graph of six questions with the evidence path for q-4 highlighted](graph.png)

## Board

Read each question once and compute its lane from the current graph. For this
example each question has at most one direct work item and one proposed answer.
Apply the first matching rule.

| Graph condition | Lane |
| --- | --- |
| A node behind an `answers` or `supports` link was retracted or has a newer revision than the link references | Review |
| The question is `answered` and has a current answer | Answered |
| An `answers` link proposes an answer | Review |
| Linked work is `blocked` or a `depends_on` prerequisite is unfinished | Blocked |
| Linked work is `running` | In progress |
| Otherwise | Ready |

For instance, `w-11` is open, but it depends on the running delay test
`w-10`. The board puts `q-6` in **Blocked** until that test finishes.

![Six question cards across five lanes at revision 33](board.png)

## Issue and agent handoff

The question supplies the title. Its incoming and outgoing links supply the
body. For review, follow the answering claim back through `supports` to the
observations, then through `cites` to the logs. The handoff includes the
relevant nodes, directed links, graph revision and suggested next command.

![Issue q-4 showing four direct links, two log excerpts and a reviewer action](issue.png)

Try **Link → Close → Retract** on the replay. Completing `w-9` leaves `q-4`
open for a reviewer. Once the reviewer accepts the answer, withdrawing
`obs-19` sends the card back to **Review**. The stored question remains
`answered` until an agent explicitly reopens it.

The [CLI graph](receipts.json) matches **Link** at revision 33. From the
repository root, inspect that snapshot with

```sh
python3 egraph.py examples/receipt-investigation/receipts.json brief q-4
```

The page embeds the recorded history. It never reads or updates your local
graph. To replay a change with the CLI, use **Export JSON** on the preceding
step and run the displayed commands on that copy.
