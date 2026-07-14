import { useEffect, useState } from "react"

export default function Chat() {

    const [query, setQuery] = useState("")

    const handleSend = async () => {
        const req = await fetch("http://localhost:5000/ollama", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                query
            }),
        })
        const res = await req.json();
        console.log(res);

    }
    return (<>

        <div>
            <input value={query} onChange={(e) => setQuery(e.target.value)} type="text" className="border" />
            <button onClick={handleSend}>Send</button>

            <div>
                <p></p>
            </div>
        </div>
    </>)
}