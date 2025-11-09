### Collaborative Canvas



A real-time, multi-user collaborative drawing application built with Node.js, Express, and Socket.io. Users can join rooms, draw together, and see each other's creations appear instantly.



This project features a dark-mode theme and a server-authoritative state model that handles undo, redo, and clear actions for all connected clients.



#### Features



\-   **Real-time Drawing:** Lines appear instantly on all clients' screens.

\-   **Multi-Room Support:** Users can join different rooms via a URL query (`?room=my-room-name`).

\-   **Shared Tools:** Color, stroke width, and tool (pen/eraser) are shared.

\-   **Global State:** Undo, Redo, and Clear actions are synced for all users in a room.

\-   **Dark Mode UI:** A modern, dark-themed interface.



#### Setup \& Running



**Prerequisites:**

\-   Node.js (v14 or later)

\-   npm



**Instructions:**



1\.  **Clone the repository:**

&nbsp;   ```bash

&nbsp;   git clone <your-repo-url>

&nbsp;   cd <your-project-directory>

&nbsp;   ```



2\.  **Install dependencies:**

&nbsp;   This installs Express, Socket.io, and any other required packages.

&nbsp;   ```bash

&nbsp;   npm install

&nbsp;   ```



3\.  **Run the server:**

&nbsp;   This command starts the Node.js server (likely running `server/server.js`).

&nbsp;   ```bash

&nbsp;   npm start

&nbsp;   ```



4\.  **Access the application:**

&nbsp;   Open your browser and navigate to `http://localhost:3000`.



#### How to Test with Multiple Users



The application uses URL query parameters to separate users into rooms.



1\.  **Open two browser windows.**

2\.  In the first window, go to: `http://localhost:3000?room=test`

3\.  In the second window, go to the same URL: `http://localhost:3000?room=test`



You now have two clients in the same "test" room. Drawing in one window will appear in the other. If you hit "Undo" in one window, the drawing will be undone in both.



To test different rooms, use a different room name in the second window (e.g., `?room=another-room`). The two windows will now have separate, un-synced canvases.



#### Known Limitations \& Bugs



\-   **Ephemeral State:** The server's drawing history is stored in memory. If the server restarts, all drawings are permanently lost.

\-   **Canvas Size:** The canvas is set to a fixed size in `client/canvas.js` (e.g., `1000x700`). It is not responsive and will not resize if the browser window changes.

\-   **Eraser Implementation:** The eraser "draws" with the background color (`#1e1e1e`). This is visually correct, but it is not a true "destination-out" eraser.



#### Time Spent



It took approximately 3 - 4 days to complete this assignment.

