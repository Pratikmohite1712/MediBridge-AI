import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";

const ChatCall = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<{ id: string; text: string; time: string; self: boolean }[]>([]);
  const [input, setInput] = useState("");
  const ws = useRef<WebSocket | null>(null);
  
  const roomName = `consultation-${appointmentId}`;

  useEffect(() => {
    // Connect to WebSocket
    ws.current = new WebSocket(`ws://localhost:8000/ws/chat/${roomName}`);
    
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      // If we didn't send this message, render it as received
      if (data.senderId !== socketId.current) {
        setMessages((prev) => [...prev, {
          id: data.id,
          text: data.text,
          time: data.time,
          self: false
        }]);
      }
    };

    return () => {
      if (ws.current) ws.current.close();
    };
  }, [roomName]);

  const socketId = useRef(`user-${Date.now()}`);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMsg = {
      id: Date.now().toString(),
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      senderId: socketId.current
    };

    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(newMsg));
    }

    setMessages((prev) => [...prev, { ...newMsg, self: true }]);
    setInput("");
  };

  return (
    <div className="flex h-screen w-full flex-col bg-slate-50">
      <div className="flex items-center justify-between bg-primary p-4 text-primary-foreground shadow-md">
        <button
          onClick={() => navigate("/appointments")}
          className="flex items-center gap-2 rounded-lg bg-white/20 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/30"
        >
          <ArrowLeft className="h-4 w-4" /> Exit
        </button>
        <div className="font-semibold">Secure Chat Consultation</div>
        <div className="w-16" /> {/* Placeholder for balance */}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.self ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${msg.self ? 'bg-primary text-primary-foreground' : 'bg-white text-slate-800'}`}>
              <p className="text-sm">{msg.text}</p>
              <span className="mt-1 block text-right text-[10px] opacity-70">{msg.time}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white p-4 shadow-t">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 rounded-full border bg-slate-50 px-4 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <button type="submit" className="flex items-center justify-center rounded-full bg-primary p-2 text-primary-foreground transition-colors hover:bg-primary/90">
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatCall;
