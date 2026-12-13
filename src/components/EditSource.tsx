export default function EditSource() {
  const field = "block w-full mt-1 px-3 py-2.5 text-base border border-[#d4cbb8] bg-white rounded-xl";
  return <fieldset className="bg-[#fffdf9] border border-[#e7e0d0] rounded-2xl p-5 space-y-3 text-sm min-w-0">
    <legend className="sr-only">Source de la modification</legend>
    <h3 className="font-semibold text-lg text-[#2f5142]">Source de la modification</h3>
    <p>Facultatif. La référence sera ajoutée à l’onglet Sources avec cette modification.</p>
    <label className="block">Information concernée
      <input className={field} name="sourceEvent" placeholder="Naissance, décès, filiation…" maxLength={200} />
    </label>
    <label className="block">Référence de la source
      <textarea className={field} name="sourceReference" placeholder="Commune, année, numéro d’acte et page, ou nom de l’arbre et auteur" rows={2} maxLength={2000} />
    </label>
    <label className="block">Lien vers la source (facultatif)
      <input className={field} name="sourceUrl" type="url" maxLength={2048} placeholder="https://…" />
    </label>
    <label className="block">Certitude
      <select className={field} name="sourceConfidence" defaultValue="unverified">
        <option value="unverified">À vérifier</option>
        <option value="approximate">Approximatif</option>
        <option value="confirmed">Confirmé</option>
      </select>
    </label>
  </fieldset>;
}
