import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Power } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { ROLE_LABELS, ROLES } from '../../../config/constants';
import {
  createUtilisateur,
  listAgences,
  listUtilisateurs,
  toggleUtilisateurActif,
  updateUtilisateur,
  validateUtilisateur,
} from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { DataState } from '../../../components/shared/DataState';

const EMPTY_FORM = {
  nom: '',
  email: '',
  motDePasse: '',
  role: ROLES.CAISSIER,
  agenceId: '',
};

export function UtilisateursPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [agences, setAgences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usersList, agencesList] = await Promise.all([
        listUtilisateurs(),
        listAgences(),
      ]);
      setUsers(usersList);
      setAgences(agencesList);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function openCreate() {
    setEditing(null);
    const firstActive = agences.find((a) => a.actif) || agences[0];
    setForm({
      ...EMPTY_FORM,
      agenceId: firstActive ? String(firstActive.id) : '',
    });
    setFieldErrors({});
    setFormOpen(true);
  }

  function openEdit(u) {
    setEditing(u);
    setForm({
      nom: u.nom,
      email: u.email,
      motDePasse: '',
      role: u.role,
      agenceId: u.agenceId ? String(u.agenceId) : '',
    });
    setFieldErrors({});
    setFormOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const errors = validateUtilisateur(form, Boolean(editing));
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      if (editing) {
        await updateUtilisateur(editing.id, form);
        setFeedback({ type: 'success', text: 'Compte employé mis à jour.' });
      } else {
        await createUtilisateur(form);
        setFeedback({ type: 'success', text: 'Compte employé créé.' });
      }
      setFormOpen(false);
      await loadUsers();
    } catch (err) {
      const norm = normalizeError(err);
      setFieldErrors(norm.fieldErrors || {});
      setFeedback({ type: 'error', text: norm.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmToggle() {
    if (!confirmTarget) return;
    setToggling(true);
    setFeedback(null);
    try {
      const updated = await toggleUtilisateurActif(
        confirmTarget.id,
        currentUser?.id
      );
      setFeedback({
        type: 'success',
        text: `Compte de ${updated.nom} ${updated.actif ? 'réactivé' : 'désactivé'}.`,
      });
      setConfirmTarget(null);
      await loadUsers();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
      setConfirmTarget(null);
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Utilisateurs &amp; Rôles
          </h1>
          <p className="text-sm text-slate-600">
            Affectation par agence et contrôle des accès (R1, R2, R8).
          </p>
        </div>
        <Button variant="cta" onClick={openCreate}>
          <Plus className="h-5 w-5" />
          <span>Nouvel utilisateur</span>
        </Button>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState
        loading={loading}
        error={error}
        empty={users.length === 0}
        onRetry={loadUsers}
        emptyTitle="Aucun utilisateur"
      >
        <div className="grid gap-3 md:grid-cols-2">
          {users.map((u) => (
            <div
              key={u.id}
              className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate text-base font-extrabold text-brand-primary">
                    {u.nom}
                  </h2>
                  <p className="truncate text-xs text-slate-600">{u.email}</p>
                </div>
                <StatusBadge active={u.actif} />
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge tone="info">{ROLE_LABELS[u.role] || u.role}</Badge>
                <Badge tone="neutral">{u.agenceNom}</Badge>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="flex-1 min-h-[44px]"
                  onClick={() => openEdit(u)}
                >
                  <Pencil className="h-4 w-4" />
                  <span>Modifier</span>
                </Button>
                <Button
                  variant={u.actif ? 'danger' : 'primary'}
                  className="min-h-[44px]"
                  disabled={u.id === currentUser?.id}
                  onClick={() => setConfirmTarget(u)}
                >
                  <Power className="h-4 w-4" />
                  <span>{u.actif ? 'Désactiver' : 'Réactiver'}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DataState>

      <Modal
        open={formOpen}
        title={editing ? 'Modifier le compte' : 'Nouvel utilisateur'}
        onClose={() => !submitting && setFormOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <Input
            label="Nom complet"
            required
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            error={fieldErrors.nom}
          />
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={fieldErrors.email}
          />
          <Input
            label={editing ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}
            type="password"
            required={!editing}
            value={form.motDePasse}
            onChange={(e) => setForm({ ...form, motDePasse: e.target.value })}
            error={fieldErrors.motDePasse}
          />
          <Select
            label="Rôle (unique)"
            required
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            error={fieldErrors.role}
          >
            {Object.entries(ROLE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            label="Agence rattachée"
            required
            value={form.agenceId}
            onChange={(e) => setForm({ ...form, agenceId: e.target.value })}
            error={fieldErrors.agenceId}
          >
            <option value="">Sélectionner une agence...</option>
            {agences
              .filter((a) => a.actif || a.id === Number(form.agenceId))
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nom}{!a.actif ? ' (désactivée)' : ''}
                </option>
              ))}
          </Select>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              disabled={submitting}
              onClick={() => setFormOpen(false)}
            >
              Annuler
            </Button>
            <Button type="submit" variant="cta" loading={submitting}>
              Enregistrer
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmTarget)}
        title={confirmTarget?.actif ? 'Désactiver le compte' : 'Réactiver le compte'}
        onClose={() => !toggling && setConfirmTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={toggling}
              onClick={() => setConfirmTarget(null)}
            >
              Annuler
            </Button>
            <Button
              variant={confirmTarget?.actif ? 'danger' : 'primary'}
              loading={toggling}
              onClick={handleConfirmToggle}
            >
              Confirmer
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Confirmer la {confirmTarget?.actif ? 'désactivation' : 'réactivation'} du
          compte de <strong>{confirmTarget?.nom}</strong> ? (R8 : aucune suppression).
        </p>
      </Modal>
    </div>
  );
}
