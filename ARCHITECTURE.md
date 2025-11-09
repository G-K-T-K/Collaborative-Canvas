# Architecture Overview

This document outlines the technical architecture of the Collaborative Canvas application, focusing on data flow and state management.

## 1. Data Flow Diagram (Drawing Event)

The flow of a single drawing operation from one user to another is handled via a client-draw, server-broadcast model.

1.  **Client A** draws on their canvas.
2.  The browser captures the `mousemove` event.
3.  Client A renders the line locally first (optimistic update).
4.  Client A sends a `socket.emit('drawing', operationData)` to the server.
5.  The **Server** receives the `drawing` event.
6.  The Server saves the `operationData` to the room's history (`State.addOperation`).
7.  The Server broadcasts the event to all *other* clients in the room: `socket.to(room).emit('drawing', operationData)`.
8.  **Client B** (and C, D, etc.) receives the `drawing` event.
9.  Client B calls its `externalDraw(operationData)` function to render the line on its canvas.

## 2. WebSocket Protocol

The client and server communicate using a defined set of Socket.io events. The server is the single source of truth for the canvas state.

| Event Name | Sender | Receiver(s) | Description |
| :--- | :--- | :--- | :--- |
| **`drawing`** | Client | Server | Sent when a user draws a single path. |
| `drawing` | Server | Clients in Room | Broadcasts a new path to other clients. |
| | | | |
| **`undo`** | Client | Server | Requests to undo the last operation. |
| **`redo`** | Client | Server | Requests to redo the last undone operation. |
| **`clear`** | Client | Server | Requests to clear the entire canvas. |
| | | | |
| **`canvas-state`** | Server | Client(s) | Broadcasts the *entire* canvas history. This is the source of truth, sent on user join, undo, redo, and clear. |


## 3. Undo/Redo Strategy (Centralized State)

The core of the application is a **server-authoritative state model** managed in `server/drawing-state.js`.

-   **State:** The server maintains two arrays for each room: `undoStack` and `redoStack`.
-   **`undoStack`**: This is the main drawing history. All new operations are pushed here.
-   **`redoStack`**: This stores operations that have been undone.

**Undo Flow:**
1.  Client sends `undo`.
2.  Server pops the last operation from `undoStack` and pushes it onto `redoStack`.
3.  Server broadcasts the **entire `undoStack`** (which is now one item shorter) to all clients via the `canvas-state` event.
4.  All clients receive the new `undoStack` and call `redrawCanvas()`, which clears and redraws the entire canvas from the new history.

**Redo Flow:**
1.  Client sends `redo`.
2.  Server pops the last operation from `redoStack` and pushes it onto `undoStack`.
3.  Server broadcasts the **entire `undoStack`** (now one item longer) to all clients via `canvas-state`.
4.  All clients redraw.

This strategy ensures that all clients are **always in perfect sync** after any state-changing operation (undo, redo, clear).

## 4. Performance Decisions

-   **Optimistic Updates (`drawing` event):** When a user draws, we send the small `drawing` operation to other clients immediately. This feels fast and low-latency, as clients don't have to wait for the full `canvas-state`.
-   **Authoritative Sync (`canvas-state` event):** When a user joins, undos, or redos, we send the *entire history*.
    -   **Pro:** This is simple and guarantees consistency. There is no risk of clients getting out of sync.
    -   **Con:** This is not scalable. If a drawing has 10,000 operations, that entire array is sent to every client on every undo. For this project, simplicity and consistency were prioritized over micro-optimization.

## 5. Conflict Resolution

**Strategy: "Last Write Wins" (Implicit)**

This architecture has no real "conflicts" to resolve. The Node.js server is single-threaded.

1.  If User A and User B draw at the exact same time, their `drawing` events arrive in the server's event queue.
2.  The server processes them one at a time, in the order it receives them.
3.  `State.addOperation(op)` is a synchronous array `push()`.
4.  The operation that is processed first is added to the `undoStack`, then the next operation is added.

There is no parallel processing or data merging. The server simply serializes all incoming operations, creating a single, definitive timeline.