import React, { useState } from 'react';
import { MessageSquareCode, X, Send } from 'lucide-react';

const EduBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ text: "Hey there! I'm the EduVault assistant. Need help finding Calculus notes?", isBot: true }]);
  const [input, setInput] = useState("");

  const handleMsg = (e) => {
    e.preventDefault();
    if(!input) return;
    const userMsg = input.toLowerCase();
    const newMsgs = [...messages, { text: input, isBot: false }];
    setMessages(newMsgs);
    setInput("");
    
    setTimeout(() => {
        let reply = "You can find all resources in the 'Resources' tab. Use the search bar for specific topics!";
        if (userMsg.includes("upload")) reply = "Just click the blue 'Upload' button at the top!";
        if (userMsg.includes("admin")) reply = "Admins can delete any content. Try using the secret key in signup!";
        setMessages([...newMsgs, { text: reply, isBot: true }]);
    }, 800);
  };

  return (
    <div className="fixed bottom-8 right-8 z-[200]">
      {isOpen ? (
        <div className="w-80 h-[450px] bg-white rounded-[2rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
          <div className="bg-[#004ac6] p-6 text-white flex justify-between items-center">
            <span className="font-bold text-sm tracking-tight">EduVault Assistant</span>
            <X size={18} className="cursor-pointer" onClick={() => setIsOpen(false)} />
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
            {messages.map((m, i) => (
              <div key={i} className={`p-3 text-[11px] rounded-2xl max-w-[85%] font-medium ${m.isBot ? 'bg-white text-slate-600 self-start shadow-sm border border-slate-100' : 'bg-[#004ac6] text-white self-end ml-auto shadow-md'}`}>
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleMsg} className="p-4 bg-white border-t border-slate-50 flex gap-2">
            <input className="flex-1 bg-slate-100 rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-[#004ac6]" placeholder="Ask a question..." value={input} onChange={e => setInput(e.target.value)} />
            <button className="bg-[#004ac6] text-white p-2.5 rounded-xl transition hover:bg-[#003ea8]"><Send size={16}/></button>
          </form>
        </div>
      ) : (
        <button onClick={() => setIsOpen(true)} className="bg-[#004ac6] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center gap-2">
          <MessageSquareCode size={24} />
          <span className="text-xs font-black uppercase tracking-widest pr-2">EduBot</span>
        </button>
      )}
    </div>
  );
};
export default EduBot;