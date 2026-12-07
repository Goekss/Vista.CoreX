import React from 'react';
import { useLanguage } from '../../../hooks/useLanguage';

const TYPE_LABELS = {
  kanban_board_erstellen: 'vikaTypBoard',
  kanban_aufgabe_erstellen: 'vikaTypTask',
  bericht_erstellen: 'vikaTypReport',
  mail_senden: 'vikaTypMail',
  sms_senden: 'vikaTypSms',
  erinnerung_erstellen: 'vikaTypReminder',
  termin_erstellen: 'vikaTypAppointment',
};

const TYPE_ICONS = {
  kanban_board_erstellen: 'bi-kanban',
  kanban_aufgabe_erstellen: 'bi-check2-square',
  bericht_erstellen: 'bi-file-earmark-text',
  mail_senden: 'bi-envelope',
  sms_senden: 'bi-chat-dots',
  erinnerung_erstellen: 'bi-bell',
  termin_erstellen: 'bi-calendar-event',
};

function formatZeit(wert) {
  if (!wert) return '';
  const date = new Date(wert);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}

export default function VikaAktionenPanel({
  aktionen = [],
  loading = false,
  error = null,
  busyId = null,
  onBestaetigen,
  onAblehnen,
  onReload,
  onClose,
}) {
  const { t } = useLanguage();

  return (
    <div className="vika-aktionen-panel" role="dialog" aria-label={t('chat.vikaApprovals', 'Approvals')}>
      <div className="vika-aktionen-header">
        <div className="vika-aktionen-title">
          <i className="bi bi-shield-check"></i>
          <span>{t('chat.vikaApprovals', 'Approvals')}</span>
          {aktionen.length > 0 && <span className="vika-aktionen-count">{aktionen.length}</span>}
        </div>
        <div className="vika-aktionen-header-actions">
          <button
            type="button"
            className="vika-aktionen-icon-btn"
            onClick={onReload}
            title={t('common.loading', 'Refresh')}
            disabled={loading}
          >
            <i className={`bi bi-arrow-clockwise ${loading ? 'vika-spin' : ''}`}></i>
          </button>
          <button
            type="button"
            className="vika-aktionen-icon-btn"
            onClick={onClose}
            title={t('common.close', 'Close')}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      </div>

      <div className="vika-aktionen-body">
        {error && (
          <div className="vika-aktionen-error">
            <i className="bi bi-exclamation-triangle"></i>
            {t('chat.vikaLoadError', 'Approvals could not be loaded.')}
          </div>
        )}

        {!error && !loading && aktionen.length === 0 && (
          <div className="vika-aktionen-empty">
            <i className="bi bi-check2-circle"></i>
            <p>{t('chat.vikaNoApprovals', 'No pending approvals')}</p>
          </div>
        )}

        {aktionen.map((aktion) => {
          const istBusy = busyId === aktion.id;
          const typKey = TYPE_LABELS[aktion.typ];
          const typLabel = typKey ? t(`chat.${typKey}`, aktion.typ) : aktion.typ;

          return (
            <div key={aktion.id} className="vika-aktionen-card">
              <div className="vika-aktionen-card-head">
                <span className="vika-aktionen-typ">
                  <i className={`bi ${TYPE_ICONS[aktion.typ] || 'bi-lightning-charge'}`}></i>
                  {typLabel}
                </span>
                <span className="vika-aktionen-time">{formatZeit(aktion.vorgeschlagenAm)}</span>
              </div>

              <p className="vika-aktionen-beschreibung">{aktion.beschreibung}</p>

              {aktion.typ === 'sms_senden' && (
                <p className="vika-aktionen-hint">
                  <i className="bi bi-info-circle"></i>
                  {t('chat.vikaDemoSms', 'Demo — SMS is only logged by the backend.')}
                </p>
              )}

              <div className="vika-aktionen-actions">
                <button
                  type="button"
                  className="vika-btn-approve"
                  onClick={() => onBestaetigen(aktion.id)}
                  disabled={istBusy}
                >
                  <i className="bi bi-check-lg"></i>
                  {istBusy ? t('chat.vikaProcessing', 'Executing…') : t('chat.vikaApprove', 'Approve')}
                </button>
                <button
                  type="button"
                  className="vika-btn-reject"
                  onClick={() => onAblehnen(aktion.id)}
                  disabled={istBusy}
                >
                  <i className="bi bi-x-lg"></i>
                  {t('chat.vikaReject', 'Reject')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
