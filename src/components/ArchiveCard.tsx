import type { SourceEvidence } from '@/lib/overrides-store';
import ArchiveVisual from './ArchiveVisual';

export default function ArchiveCard({ source }: { source: SourceEvidence }) {
  const { archive, url, reference } = source;
  if (!archive || !url) return null;
  return <article className="source-item" style={{minWidth:0,overflowWrap:'anywhere'}}>
    <h3>{archive.title}</h3>
    {archive.image ? <ArchiveVisual title={archive.title} image={archive.image} url={url} credit={reference.split(' — ')[0]} license={archive.license}/>
      : <a href={url} target="_blank" rel="noreferrer">Ouvrir le document original ↗</a>}
    <details><summary>Provenance et réserves</summary><p>{reference}</p></details>
  </article>;
}
