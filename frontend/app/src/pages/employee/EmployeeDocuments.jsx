import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import DataTable from '../../components/DataTable';
import { api } from '../../data/api';

const initialForm = { document_type: 'CONTRACT', document_name: '', file_url: '' };

export default function EmployeeDocuments() {
  const [documents, setDocuments] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.myDocuments().then(setDocuments).catch((error) => setMessage(error.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    try {
      const document = await api.uploadDocumentReference(form);
      setDocuments((current) => [document, ...current]);
      setForm(initialForm);
      setMessage('Document reference saved.');
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <>
      {message && <div className="banner banner-info" role="status">{message}</div>}
      <Card title="Add document reference" subtitle="Store a path or URL; the binary file stays in file storage.">
        <form onSubmit={submit} className="form-grid">
          <div className="field">
            <label htmlFor="document-type">Type</label>
            <input id="document-type" className="input" value={form.document_type} onChange={(event) => setForm({ ...form, document_type: event.target.value })} required />
          </div>
          <div className="field">
            <label htmlFor="document-name">Name</label>
            <input id="document-name" className="input" value={form.document_name} onChange={(event) => setForm({ ...form, document_name: event.target.value })} required />
          </div>
          <div className="field span-2">
            <label htmlFor="file-url">File path or URL</label>
            <input id="file-url" className="input" value={form.file_url} onChange={(event) => setForm({ ...form, file_url: event.target.value })} required />
          </div>
          <Button type="submit" variant="primary">Save Document</Button>
        </form>
      </Card>
      <Card title="My documents">
        <DataTable
          columns={[
            { key: 'document_type', label: 'Type' },
            { key: 'document_name', label: 'Name' },
            { key: 'file_url', label: 'Reference' },
            { key: 'uploaded_at', label: 'Uploaded', render: (row) => new Date(row.uploaded_at).toLocaleDateString() },
          ]}
          rows={documents}
          rowKey={(row) => row.id}
          emptyTitle="No documents yet"
        />
      </Card>
    </>
  );
}
