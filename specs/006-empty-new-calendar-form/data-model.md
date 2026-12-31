# Data model: New calendar form opens empty

No table changes. Nothing new is stored: the form and the memory of a created calendar live only while
the page is open.

## Life of the «+ New» form

| State | Fields | What happens next |
|---|---|---|
| Fresh | empty; currency = profile's default, else EUR | typing → In use |
| In use | what was typed | another curtain opened, a failed check or a failed save → stays In use; calendar created → Done |
| Done | still hold the values, the curtain is closing or closed | «+ New» opens → Fresh |

- «Done» is never seen in an open curtain.
- Reloading the page or logging out → Fresh, as today.
