import { useState } from "react";

export function ChatComposer({ask, busy}: {ask: (prompt: string) => void; busy: boolean}) {
    const [prompt, setPrompt] = useState('');

    return <form onSubmit={(e)=> {
            e.preventDefault();
            ask(prompt);
            setPrompt('');
        }} style={{ display: 'flex', gap: 8, position: "relative" }}>
        <input value={prompt} onChange={e => setPrompt(e.target.value)}
            placeholder="ask something…" style={{ 
                flex: 1,
                border: "1px solid #e5e5e5",
                padding: "20px 10px",
                borderRadius: "24px",
                background: "#f7f7f8"
            }} />
        <button disabled={busy} style={{
            position:"absolute", 
            right: 8,
            top: "calc(50% - 15px)",
            borderRadius: "20px",   
            border: "none",
            height: "30px",
            width: "30px",
            background: "#10a37f",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
        }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-arrow-up aui-composer-send-icon size-4" aria-hidden="true"><path d="m5 12 7-7 7 7"></path><path d="M12 19V5"></path></svg>
        </button>
    </form>
}