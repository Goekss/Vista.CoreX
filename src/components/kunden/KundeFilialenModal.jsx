import { useEffect, useState, useCallback } from 'react';
import { Button, Modal, Form, Alert, ListGroup, Spinner, Badge } from 'react-bootstrap';
import { useLanguage } from '../../hooks/useLanguage';
import { filialeApi } from '../../api/filialeApi';

const LEERES_FORMULAR = { name: '', adresse: '', telefon: '' };

/**
 * Filialen eines Kunden: Liste + Anlegen/Bearbeiten/Loeschen (Kunde -> Filiale).
 * Ersetzt die ehemalige eigene Filialen-Seite in der Sidebar.
 */
export default function KundeFilialenModal({ kunde, onHide, onChanged }) {
  const { t } = useLanguage();

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(LEERES_FORMULAR);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await filialeApi.getByKunde(kunde.id);
      setList(res.data || []);
    } catch (err) {
      if (import.meta.env.DEV) console.error('[Filiale] Load error:', err);
      setError(t('common.loadError', 'Daten konnten nicht geladen werden.'));
    } finally {
      setLoading(false);
    }
  }, [kunde.id, t]);

  useEffect(() => {
    // Modal wird beim Oeffnen gemountet; Laden im naechsten Tick vermeidet Kaskaden-Renders.
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const openNew = () => {
    setEditItem(null);
    setForm(LEERES_FORMULAR);
    setError('');
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name || '',
      adresse: item.adresse || '',
      telefon: item.telefon || '',
    });
    setError('');
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      name: form.name.trim(),
      adresse: form.adresse.trim(),
      telefon: form.telefon.trim(),
      kundeId: kunde.id,
    };

    try {
      if (editItem) {
        await filialeApi.update(editItem.id, payload);
      } else {
        await filialeApi.create(payload);
      }
      setShowForm(false);
      await load();
      onChanged?.();
    } catch (err) {
      const msg = err?.response?.data?.message
        || Object.values(err?.response?.data?.errors || {}).flat()[0]
        || t('common.saveError', 'Fehler beim Speichern');
      setError(msg);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await filialeApi.delete(id);
      await load();
      onChanged?.();
    } catch (err) {
      // Strenge Struktur: letzte Filiale darf nicht geloescht werden (HTTP 409).
      const msg = err?.response?.data?.message || t('common.deleteError', 'Fehler beim Loeschen');
      setError(msg);
    }
  };

  return (
    <Modal show onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="bi bi-building me-2" />
          {t('kunden.filialen', 'Filialen')} — {kunde.unternehmen}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center py-3"><Spinner size="sm" /></div>
        ) : showForm ? (
          <Form onSubmit={handleSave}>
            {error && <Alert variant="danger">{error}</Alert>}
            <div className="row g-3">
              <div className="col-12">
                <Form.Label>Name *</Form.Label>
                <Form.Control
                  required
                  value={form.name}
                  placeholder="z. B. Hauptsitz, Filiale Berlin"
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="col-12">
                <Form.Label>Adresse</Form.Label>
                <Form.Control
                  value={form.adresse}
                  onChange={(e) => setForm({ ...form, adresse: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <Form.Label>Telefon</Form.Label>
                <Form.Control
                  value={form.telefon}
                  onChange={(e) => setForm({ ...form, telefon: e.target.value })}
                />
              </div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <Button type="submit" className="rounded-2">{t('common.save')}</Button>
              <Button variant="secondary" className="rounded-2" onClick={() => setShowForm(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          </Form>
        ) : (
          <>
            {error && <Alert variant="danger">{error}</Alert>}
            <div className="d-flex justify-content-end mb-2">
              <Button size="sm" className="rounded-2" onClick={openNew}>
                <i className="bi bi-plus-lg me-1" /> {t('common.add')}
              </Button>
            </div>
            <ListGroup>
              {list.length === 0 && (
                <ListGroup.Item className="text-muted">{t('common.noData')}</ListGroup.Item>
              )}
              {list.map((item) => (
                <ListGroup.Item key={item.id} className="d-flex justify-content-between align-items-center">
                  <div>
                    <strong>{item.name}</strong>
                    {typeof item.ansprechpartnerAnzahl === 'number' && (
                      <span className="ms-2">
                        <Badge bg={item.ansprechpartnerAnzahl > 0 ? 'success' : 'secondary'} className="fw-normal small">
                          <i className="bi bi-person-lines-fill me-1" />
                          {item.ansprechpartnerAnzahl}
                        </Badge>
                      </span>
                    )}
                    <div className="small text-muted">
                      {item.adresse && <span className="me-3"><i className="bi bi-geo-alt me-1" />{item.adresse}</span>}
                      {item.telefon && <span><i className="bi bi-telephone me-1" />{item.telefon}</span>}
                    </div>
                  </div>
                  <div className="d-flex gap-1">
                    <Button size="sm" variant="outline-primary" className="rounded-2" onClick={() => openEdit(item)}>
                      <i className="bi bi-pencil" />
                    </Button>
                    <Button size="sm" variant="outline-danger" className="rounded-2" onClick={() => handleDelete(item.id)}>
                      <i className="bi bi-trash" />
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" className="rounded-2" onClick={onHide}>
          {t('common.close')}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
