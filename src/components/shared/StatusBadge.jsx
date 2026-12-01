import { Badge } from '../ui/Badge';
import { SALE_STATUSES } from '../../config/constants';

export function StatusBadge({ status, active }) {
  if (typeof active === 'boolean') {
    return (
      <Badge tone={active ? 'success' : 'danger'}>
        {active ? 'Actif' : 'Désactivé'}
      </Badge>
    );
  }

  const info = SALE_STATUSES[status] || { label: status, tone: 'neutral' };
  return <Badge tone={info.tone}>{info.label}</Badge>;
}
