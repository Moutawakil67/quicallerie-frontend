import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import {
  createProduit,
  getProduit,
  listCategories,
  updateProduit,
} from '../api';
import { validateProduit } from '../schemas';
import { normalizeError } from '../../../lib/api/errors';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { Alert } from '../../../components/ui/Alert';
import { Spinner } from '../../../components/ui/Spinner';

const INITIAL_FORM = {
  nom: '',
  reference: '',
  categorieId: '',
  unite: 'unité',
  description: '',
  prixDetail: '',
  prixGros: '',
  stockMinimum: '10',
  stockInitial: '0',
};

export function ProduitFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loadingPage, setLoadingPage] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingPage(true);
      setError('');
      try {
        const cats = await listCategories();
        if (!active) return;
        setCategories(cats);

        if (isEdit) {
          const prod = await getProduit(id);
          if (!active) return;
          setForm({
            nom: prod.nom,
            reference: prod.reference,
            categorieId: String(prod.categorieId),
            unite: prod.unite,
            description: prod.description || '',
            prixDetail: String(prod.prixDetail),
            prixGros: String(prod.prixGros),
            stockMinimum: String(prod.stockMinimum),
            stockInitial: '0',
          });
        } else if (cats.length > 0) {
          setForm((prev) => ({ ...prev, categorieId: String(cats[0].id) }));
        }
      } catch (err) {
        if (active) setError(normalizeError(err).message);
      } finally {
        if (active) setLoadingPage(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validation = validateProduit(form);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await updateProduit(id, form);
        setSuccess('Produit mis à jour avec succès.');
      } else {
        await createProduit(form);
        setSuccess('Produit créé avec succès.');
      }
      setTimeout(() => navigate('/produits'), 400);
    } catch (err) {
      const normalized = normalizeError(err);
      setError(normalized.message);
      setFieldErrors(normalized.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingPage) return <Spinner />;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/produits">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Retour</span>
          </Button>
        </Link>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          {isEdit ? 'Modifier le produit' : 'Nouveau produit'}
        </h1>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-slate-300 bg-white p-5 space-y-4 shadow-card"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nom du produit"
            name="nom"
            required
            placeholder="Ex: Ciment Bouclier 32.5R"
            value={form.nom}
            onChange={(e) => handleChange('nom', e.target.value)}
            error={fieldErrors.nom}
          />
          <Input
            label="Référence"
            name="reference"
            required
            placeholder="Ex: CIM-325"
            value={form.reference}
            onChange={(e) => handleChange('reference', e.target.value)}
            error={fieldErrors.reference}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Catégorie"
            name="categorieId"
            required
            value={form.categorieId}
            onChange={(e) => handleChange('categorieId', e.target.value)}
            error={fieldErrors.categorieId}
          >
            <option value="">Choisir...</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nom}
              </option>
            ))}
          </Select>

          <Input
            label="Unité de vente"
            name="unite"
            required
            placeholder="sac, barre, mètre, unité..."
            value={form.unite}
            onChange={(e) => handleChange('unite', e.target.value)}
            error={fieldErrors.unite}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Prix détail (FCFA)"
            name="prixDetail"
            type="number"
            min="1"
            required
            value={form.prixDetail}
            onChange={(e) => handleChange('prixDetail', e.target.value)}
            error={fieldErrors.prixDetail}
          />
          <Input
            label="Prix gros (FCFA)"
            name="prixGros"
            type="number"
            min="1"
            required
            hint="Doit être inférieur ou égal au prix détail (R9)"
            value={form.prixGros}
            onChange={(e) => handleChange('prixGros', e.target.value)}
            error={fieldErrors.prixGros}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Stock minimum d'alerte"
            name="stockMinimum"
            type="number"
            min="0"
            required
            value={form.stockMinimum}
            onChange={(e) => handleChange('stockMinimum', e.target.value)}
            error={fieldErrors.stockMinimum}
          />
          {!isEdit && (
            <Input
              label="Stock initial (par dépôt)"
              name="stockInitial"
              type="number"
              min="0"
              value={form.stockInitial}
              onChange={(e) => handleChange('stockInitial', e.target.value)}
            />
          )}
        </div>

        <Input
          label="Description"
          name="description"
          placeholder="Caractéristiques techniques..."
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
        />

        <Button type="submit" variant="cta" loading={submitting} className="w-full">
          <Save className="h-5 w-5" />
          <span>{isEdit ? 'Enregistrer les modifications' : 'Créer le produit'}</span>
        </Button>
      </form>
    </div>
  );
}
