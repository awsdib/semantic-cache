type ServerMessageProps = {
    key: string;
    response: string;
    at: string;
    source: string;
    ms: number;
    score: string | undefined;
    matched: string | undefined;
    ttl: number | undefined;
};

const fmtTtl = (s: number) =>
  s < 0 ? 'never' : s < 60 ? `${s}s` : s < 3600 ? `${Math.round(s / 60)}m` : `${Math.round(s / 3600)}h`;

export function ServerMessage({key, response, at, source, ms, score, matched, ttl}: ServerMessageProps & { matched?: string; ttl?: number }) {
 return <div key={key} style={{
        marginRight: 'auto',
        display: 'flex',
        flexDirection: 'column'
    }}>
        <div style={{
                display: 'flex',
                flexDirection: 'row', 
                alignItems: "center"
            }}>
            <div style={{
                borderRadius: "20px", 
                width: "30px", 
                height: "30px", 
                background: "#eee",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
                }}> 🤖
            </div>

            <div style={{          
                margin: "5px",
                padding: "5px",
                display: "inline-block",
                lineHeight: "1.5",
                textAlign: "left",
            }}>{response}
            </div>
        </div>
        <small style={{marginRight: 'auto', fontSize: "12px", color: "#666"}} >{at} · {source} · {ms}ms
            {score !== undefined && ` · score ${score}`}</small>
        {matched && <div style={{marginRight: 'auto', fontSize: "12px", color: "#666"}}><small>matched: “{matched}”</small><small>{ttl !== undefined && ` · expires in ${fmtTtl(ttl)}`}</small></div>}
    </div>
}