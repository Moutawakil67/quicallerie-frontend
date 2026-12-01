import { Badge } from '../ui/Badge';

export function StockBadge({ quantity, minimum, unite = 'u' }) {
  const qte = Number(quantity || 0);
  const min = Number(minimum || 0);

  if (qte <= 0) {
    return <Badge tone="danger">Rupture (0 {unite})</Badge>;
  }
  if (qte < min) {
    return (
      <Badge tone="warning">
        Stock bas : {qte} {unite}
      </Badge>
    );
  }
  return (
    <Badge tone="success">
      {qte} {unite}
    </Badge>
  );
}
