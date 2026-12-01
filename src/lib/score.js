export function classerClientsFidelite({
  clients,
  ventes,
  agenceId = null,
  now = new Date(),
}) {
  const cutoff = new Date(now);
  cutoff.setFullYear(cutoff.getFullYear() - 1);

  const ventesEligibles = ventes.filter((v) => {
    if (v.statut !== 'validee' || !v.clientId) return false;
    if (agenceId && v.agenceId !== Number(agenceId)) return false;
    return new Date(v.createdAt) >= cutoff;
  });

  const statsByClient = new Map();
  for (const c of clients) {
    statsByClient.set(c.id, {
      montant: 0,
      nbVentes: 0,
      creditsTotal: 0,
      creditsATemps: 0,
    });
  }

  for (const v of ventesEligibles) {
    const stat = statsByClient.get(v.clientId);
    if (!stat) continue;
    stat.montant += Number(v.total || 0);
    stat.nbVentes += 1;

    if (v.modePaiement === 'credit') {
      stat.creditsTotal += 1;
      const solde = Number(v.soldeRestant ?? 0);
      if (solde <= 0) {
        const soldeDate = v.dateSolde ? new Date(v.dateSolde) : now;
        const echeance = v.dateEcheance ? new Date(v.dateEcheance) : now;
        if (soldeDate <= echeance) {
          stat.creditsATemps += 1;
        }
      }
    }
  }

  let maxMontant = 0;
  let maxNbVentes = 0;
  for (const stat of statsByClient.values()) {
    if (stat.montant > maxMontant) maxMontant = stat.montant;
    if (stat.nbVentes > maxNbVentes) maxNbVentes = stat.nbVentes;
  }

  return clients
    .map((client) => {
      const stat = statsByClient.get(client.id);
      if (!stat || stat.nbVentes === 0) {
        return {
          ...client,
          montant12Mois: 0,
          nbVentes12Mois: 0,
          critereA: 0,
          critereB: 0,
          critereC: 0,
          score: 0,
        };
      }

      const critereA = maxMontant > 0 ? Math.round((stat.montant / maxMontant) * 100) : 0;
      const critereB = maxNbVentes > 0 ? Math.round((stat.nbVentes / maxNbVentes) * 100) : 0;
      const critereC =
        stat.creditsTotal === 0
          ? 50
          : Math.round((stat.creditsATemps / stat.creditsTotal) * 100);

      const score = Math.round(0.4 * critereA + 0.3 * critereB + 0.3 * critereC);

      return {
        ...client,
        montant12Mois: stat.montant,
        nbVentes12Mois: stat.nbVentes,
        critereA,
        critereB,
        critereC,
        score,
      };
    })
    .sort((a, b) => b.score - a.score || b.montant12Mois - a.montant12Mois);
}
