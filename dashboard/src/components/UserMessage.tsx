export function UserMessage({key, prompt, at}: {key: string, prompt: string, at: string}) {
 return <div key={key} style={{
        marginLeft: 'auto',
        display: 'flex',
        flexDirection: 'column'
    }}>
        <div style={{
            display: 'flex',
            flexDirection: 'row-reverse', alignItems: "center"}}>
        <div style={{
            borderRadius: "20px", 
            width: "30px", 
            height: "30px", 
            background: "#10a37f",
            marginLeft: 'auto',
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
        }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-user size-4" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
        </div>

        <div style={{
            borderRadius: "20px",
            margin: "5px",
            padding: "10px 16px",
            display: "inline-block",
            background: "#f7f7f8"
        }}>{prompt}</div>
        </div>
        <p style={{marginLeft: 'auto', fontSize: "12px", color: "#666"}}>
            {at}
        </p>
    </div>
}