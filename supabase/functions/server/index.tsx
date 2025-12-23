import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

type GameBoard = (string | null)[];

interface Room {
  id: string;
  player1: string; // 'X' or 'O'
  player2: string | null; // 'X' or 'O'
  board: GameBoard;
  currentTurn: string; // 'X' or 'O'
  winner: string | null; // 'X', 'O', 'draw', or null
  createdAt: number;
  player1Connected: boolean;
  player2Connected: boolean;
}

interface HistoryEntry {
  winner: string; // 'X', 'O', or 'draw'
  timestamp: number;
  roomId: string;
}

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Utility function to generate random room ID
function generateRoomId(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Utility function to check winner
function checkWinner(board: GameBoard): string | null {
  const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
  ];

  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  // Check for draw
  if (board.every(cell => cell !== null)) {
    return 'draw';
  }

  return null;
}

// Health check endpoint
app.get("/make-server-6281aa6f/health", (c) => {
  return c.json({ status: "ok" });
});

// Create a new room
app.post("/make-server-6281aa6f/rooms", async (c) => {
  try {
    const body = await c.req.json();
    const { playerSymbol } = body; // 'X' or 'O'

    if (!playerSymbol || (playerSymbol !== 'X' && playerSymbol !== 'O')) {
      return c.json({ error: "Invalid player symbol. Must be 'X' or 'O'" }, 400);
    }

    const roomId = generateRoomId();
    const room: Room = {
      id: roomId,
      player1: playerSymbol,
      player2: null,
      board: Array(9).fill(null),
      currentTurn: 'X', // X always starts
      winner: null,
      createdAt: Date.now(),
      player1Connected: true,
      player2Connected: false,
    };

    await kv.set(`room:${roomId}`, room);

    console.log(`Room created: ${roomId} with player1 as ${playerSymbol}`);
    return c.json({ roomId, room });
  } catch (error) {
    console.error("Error creating room:", error);
    return c.json({ error: "Failed to create room" }, 500);
  }
});

// Get room state
app.get("/make-server-6281aa6f/rooms/:id", async (c) => {
  try {
    const roomId = c.req.param("id");
    const room = await kv.get<Room>(`room:${roomId}`);

    if (!room) {
      return c.json({ error: "Room not found" }, 404);
    }

    return c.json({ room });
  } catch (error) {
    console.error("Error getting room:", error);
    return c.json({ error: "Failed to get room" }, 500);
  }
});

// Join room as player 2
app.post("/make-server-6281aa6f/rooms/:id/join", async (c) => {
  try {
    const roomId = c.req.param("id");
    const room = await kv.get<Room>(`room:${roomId}`);

    if (!room) {
      return c.json({ error: "Room not found" }, 404);
    }

    if (room.player2) {
      return c.json({ error: "Room is full" }, 400);
    }

    // Assign opposite symbol to player 2
    room.player2 = room.player1 === 'X' ? 'O' : 'X';
    room.player2Connected = true;

    await kv.set(`room:${roomId}`, room);

    console.log(`Player 2 joined room ${roomId} as ${room.player2}`);
    return c.json({ room });
  } catch (error) {
    console.error("Error joining room:", error);
    return c.json({ error: "Failed to join room" }, 500);
  }
});

// Make a move
app.post("/make-server-6281aa6f/rooms/:id/move", async (c) => {
  try {
    const roomId = c.req.param("id");
    const body = await c.req.json();
    const { position, player } = body; // position: 0-8, player: 'X' or 'O'

    const room = await kv.get<Room>(`room:${roomId}`);

    if (!room) {
      return c.json({ error: "Room not found" }, 404);
    }

    if (room.winner) {
      return c.json({ error: "Game is already finished" }, 400);
    }

    if (room.currentTurn !== player) {
      return c.json({ error: "Not your turn" }, 400);
    }

    if (room.board[position] !== null) {
      return c.json({ error: "Position already taken" }, 400);
    }

    // Make the move
    room.board[position] = player;
    room.currentTurn = room.currentTurn === 'X' ? 'O' : 'X';

    // Check for winner
    const winner = checkWinner(room.board);
    if (winner) {
      room.winner = winner;
      
      // Save to history
      const historyEntry: HistoryEntry = {
        winner,
        timestamp: Date.now(),
        roomId,
      };
      await kv.set(`history:${Date.now()}`, historyEntry);
      
      console.log(`Game finished in room ${roomId}. Winner: ${winner}`);
    }

    await kv.set(`room:${roomId}`, room);

    return c.json({ room });
  } catch (error) {
    console.error("Error making move:", error);
    return c.json({ error: "Failed to make move" }, 500);
  }
});

// Get game history
app.get("/make-server-6281aa6f/history", async (c) => {
  try {
    const historyEntries = await kv.getByPrefix<HistoryEntry>("history:");
    
    // Sort by timestamp descending
    historyEntries.sort((a, b) => b.timestamp - a.timestamp);

    return c.json({ history: historyEntries });
  } catch (error) {
    console.error("Error getting history:", error);
    return c.json({ error: "Failed to get history" }, 500);
  }
});

// Save bot game history
app.post("/make-server-6281aa6f/bot-history", async (c) => {
  try {
    const body = await c.req.json();
    const { winner, timestamp } = body;

    if (!winner) {
      return c.json({ error: "Winner is required" }, 400);
    }

    const historyEntry: HistoryEntry = {
      winner,
      timestamp: timestamp || Date.now(),
      roomId: 'bot-game',
    };

    await kv.set(`history:${historyEntry.timestamp}`, historyEntry);
    
    console.log(`Bot game finished. Winner: ${winner}`);
    return c.json({ success: true, entry: historyEntry });
  } catch (error) {
    console.error("Error saving bot game history:", error);
    return c.json({ error: "Failed to save bot game history" }, 500);
  }
});

Deno.serve(app.fetch);