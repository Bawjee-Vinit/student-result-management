import { useEffect, useState } from 'react';
import { api } from './api';

const subjects = ['java', 'python', 'dbms', 'networks', 'web'];
const empty = { roll: '', name: '', marks: {} };

export default function Students() {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState({ q: '', page: 1 });
  const [data, setData] = useState({ students: [], pages: 1, count: 0 });
  const [form, setForm] = useState(empty);
  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState('');
  const [version, setVersion] = useState(0);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => setQuery(old => old.q === q ? old : { q, page: 1 }), 400);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const ctrl = new AbortController();
    api('/students?' + new URLSearchParams(query), { signal: ctrl.signal })
      .then(setData).catch(e => e.name !== 'AbortError' && setMsg(e.message));
    return () => ctrl.abort();
  }, [query, version]);

  async function save(e) {
    e.preventDefault();
    try {
      await api(form._id ? `/students/${form._id}` : '/students', { method: form._id ? 'PUT' : 'POST', body: form });
      setForm(empty); setMsg('Result saved'); setVersion(v => v + 1);
    } catch (err) { setMsg(err.message); }
  }

  async function remove(id) {
    if (!confirm('Delete this student?')) return;
    try { await api(`/students/${id}`, { method: 'DELETE' }); setVersion(v => v + 1); }
    catch (err) { setMsg(err.message); }
  }

  if (result) return (
    <section>
      <h2>Marksheet</h2>
      <p>Name: {result.name}<br />Roll no: {result.roll}</p>
      <table><tbody>
        {subjects.map(s => <tr key={s}><th>{s.toUpperCase()}</th><td>{result.marks[s]}</td></tr>)}
        <tr><th>Percentage</th><td>{result.percentage.toFixed(2)}%</td></tr>
        <tr><th>Grade</th><td>{result.grade}</td></tr>
      </tbody></table>
      <div className="row">
        <button onClick={() => window.print()}>Download PDF</button>
        <button onClick={() => setResult(null)}>Back</button>
      </div>
    </section>
  );

  return (
    <>
      <form className="row" onSubmit={save}>
        {['roll', 'name'].map(k => (
          <input key={k} required placeholder={k} aria-label={k} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
        ))}
        {subjects.map(s => (
          <input key={s} type="number" min="0" max="100" required placeholder={s} aria-label={s} value={form.marks[s] ?? ''}
            onChange={e => setForm({ ...form, marks: { ...form.marks, [s]: e.target.value } })} />
        ))}
        <button>{form._id ? 'Update result' : 'Add result'}</button>
        {form._id && <button type="button" onClick={() => setForm(empty)}>Cancel</button>}
      </form>
      <input className="search" placeholder="Search: start of name or roll number" value={q} onChange={e => setQ(e.target.value)} />
      <p role="status">{msg}</p>
      <div className="scroll">
        <table>
          <thead><tr><th>Roll</th><th>Name</th><th>%</th><th>Grade</th><th>Actions</th></tr></thead>
          <tbody>
            {data.students.map(s => (
              <tr key={s._id}>
                <td>{s.roll}</td><td>{s.name}</td><td>{s.percentage.toFixed(2)}</td><td>{s.grade}</td>
                <td>
                  <button onClick={() => setResult(s)}>View</button>
                  <button onClick={() => setForm(s)}>Edit</button>
                  <button onClick={() => remove(s._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row">
        <button disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
        <span>Page {query.page} of {data.pages} ({data.count} students)</span>
        <button disabled={query.page >= data.pages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
      </div>
    </>
  );
}
