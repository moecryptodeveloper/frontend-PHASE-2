import { useEffect, useState } from "react";
import axios from "axios";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

function AccountForm({ onAdded }) {
  const [accountName, setAccountName] = useState("");
  const [cookie, setCookie] = useState("");
  const [proxyId, setProxyId] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${BACKEND}/api/accounts`, {
        account_name: accountName,
        cookie,
        proxy_id: proxyId && proxyId.trim() !== "" ? proxyId : null
      });
      onAdded(res.data);
      setAccountName("");
      setCookie("");
      setProxyId("");
    } catch (err) {
      alert("Add account failed: " + (err.response?.data?.error || err.message));
      console.error(err);
    }
  };

  return (
    <form onSubmit={submit} style={{ marginBottom: 20 }}>
      <input placeholder="Account name" value={accountName} onChange={e=>setAccountName(e.target.value)} required style={{marginRight:8}}/>
      <input placeholder="li_at cookie" value={cookie} onChange={e=>setCookie(e.target.value)} required style={{marginRight:8}}/>
      <input placeholder="Proxy ID (optional)" value={proxyId} onChange={e=>setProxyId(e.target.value)} style={{marginRight:8}}/>
      <button type="submit">Add account</button>
    </form>
  );
}

function AccountCard({ acc, onDelete, onPatch }) {
  const del = async () => {
    try {
      await axios.delete(`${BACKEND}/api/accounts/${acc.id}`);
      onDelete(acc.id);
    } catch (err) {
      alert("Delete failed: " + (err.response?.data?.error || err.message));
    }
  };
  const pause = async () => {
    try {
      const res = await axios.patch(`${BACKEND}/api/accounts/${acc.id}`, { status: acc.status === 'active' ? 'paused' : 'active' });
      onPatch(res.data);
    } catch (err) {
      alert("Update failed: " + (err.response?.data?.error || err.message));
    }
  };
  return (
    <div style={{border:"1px solid #ddd", padding:12, borderRadius:6, marginBottom:8}}>
      <div style={{display:"flex", justifyContent:"space-between"}}>
        <div>
          <strong>{acc.account_name}</strong><br/>
          <small>Status: {acc.status}</small>
        </div>
        <div>
          <button onClick={pause} style={{marginRight:6}}>{acc.status==='active' ? 'Pause' : 'Unpause'}</button>
          <button onClick={del}>Delete</button>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAccounts = async () => {
    try {
      const res = await axios.get(`${BACKEND}/api/accounts`);
      setAccounts(res.data || []);
    } catch (err) {
      console.error("Fetch accounts failed", err);
      alert("Failed to fetch accounts: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=>{ fetchAccounts(); }, []);

  const onAdded = (acc) => {
    setAccounts(prev=>[acc, ...prev]);
  };
  const onDelete = (id) => {
    setAccounts(prev=>prev.filter(a=>a.id!==id));
  };
  const onPatch = (updated) => {
    setAccounts(prev=>prev.map(a=>a.id===updated.id ? updated : a));
  };

  return (
    <div style={{padding:24, fontFamily:"Arial, sans-serif"}}>
      <h1>LinkedIn Accounts</h1>
      <p>Backend: <code>{BACKEND || "NOT SET (set NEXT_PUBLIC_BACKEND_URL in Vercel env vars)"}</code></p>
      <AccountForm onAdded={onAdded} />
      {loading ? <p>Loading...</p> : (
        accounts.length===0 ? <p>No accounts yet</p> : accounts.map(a=>(
          <AccountCard key={a.id} acc={a} onDelete={onDelete} onPatch={onPatch} />
        ))
      )}
    </div>
  )
}
